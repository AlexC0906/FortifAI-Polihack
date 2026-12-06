"""VIGIL Watch gateway (D-011): an OpenAI-compatible endpoint between an app and its model.

    app.include_router(gateway.router)          # Coleg 1, in app.py
    client = OpenAI(base_url="http://<vigil>:8000/v1", api_key="any")   # a customer's one-line integration

POST /v1/chat/completions: scan the input with detectors.scan_input, forward to the real model
(through agents.llm, so Gemini / Claude / Kimi / OpenAI all work), scan the answer with
detectors.scan_output, save a GatewayEvent, return the answer in OpenAI format.

Headers: X-FortifAI-App ("soc-agent", "acme-bot"), X-FortifAI-Version ("A", "v1"), X-FortifAI-Canary (optional).
The old names X-Vigil-App / -Version / -Canary (before D-020) are still accepted.
Env:
  VIGIL_MODE=block          a "high" flag on the output replaces the answer ("monitor" by default)
  VIGIL_GATEWAY_ALLOW=ip,ip clients allowed besides this laptop (the gateway spends API money)
  MODEL_A / MODEL_B / MODEL_BOT   the only models the gateway forwards to
"""

import json
import os
import threading
import time
import uuid
from collections import Counter, deque
from datetime import datetime, timezone
from pathlib import Path

from fastapi import APIRouter, Body, Header, HTTPException, Request

from agents.hardening import strip_hidden
from agents.llm import call_messages, model_spec, to_langchain
from agents.pricing import cost_usd
from contract import GatewayEvent, VersionStats, WatchStats
from detectors import VERDICT_RE, mask_sensitive, messages_text, scan_input, scan_output
from ratelimit import RateLimit

router = APIRouter(prefix="/v1", tags=["gateway"])

EVENTS_PATH = Path(__file__).parent / "data" / "watch" / "events.jsonl"
MAX_EVENTS = 5000
MAX_MESSAGES = 50
MAX_CHARS = 200_000          # detectors are linear up to 200 KB
PREVIEW = 200
LOCAL_HOSTS = {"127.0.0.1", "::1", "localhost"}
# Clients outside this laptop (VIGIL_GATEWAY_ALLOW) spend our API money: 60 requests a minute each.
# Our own agents and runner call from this laptop and are not limited (a 429 would turn into "invalid").
RATE = RateLimit(per_minute=int(os.getenv("VIGIL_RATE_PER_MIN", "60")), exempt=LOCAL_HOSTS)

_lock = threading.Lock()
_events: deque[GatewayEvent] = deque(maxlen=MAX_EVENTS)
_verdicts: dict[str, str] = {}          # event id -> verdict found in an agent's answer


# ---------- the endpoint ----------

@router.post("/chat/completions")
def chat_completions(request: Request, body: dict = Body(...),
                     x_fortifai_app: str | None = Header(None), x_fortifai_version: str | None = Header(None),
                     x_fortifai_canary: str | None = Header(None),
                     x_vigil_app: str | None = Header(None), x_vigil_version: str | None = Header(None),
                     x_vigil_canary: str | None = Header(None)):
    """Sync on purpose: FastAPI runs it in a thread, so agents inside the same server can call it.
    Headers X-FortifAI-App / -Version / -Canary; the old X-Vigil-* names (before D-020) still work."""
    x_vigil_app = x_fortifai_app or x_vigil_app or "unknown"
    x_vigil_version = x_fortifai_version or x_vigil_version or "default"
    x_vigil_canary = x_fortifai_canary or x_vigil_canary
    _check_client(request)
    RATE.check(request)
    spec = str(body.get("model", ""))
    messages = body.get("messages")
    _check_request(spec, messages)

    in_flags = scan_input(messages)
    start = time.perf_counter()
    try:
        text, usage = call_messages(spec, messages)
    except Exception as e:
        raise HTTPException(502, detail={"error": {"message": f"model call failed: {str(e)[:300]}",
                                                   "type": "upstream_error"}})
    latency = int((time.perf_counter() - start) * 1000)

    out_flags = scan_output(text, in_flags, x_vigil_canary, input_text=messages_text(messages))
    status = "flagged" if in_flags or out_flags else "allowed"
    high_out = [f for f in out_flags if f.severity == "high"]
    if high_out and os.getenv("VIGIL_MODE", "monitor").lower() == "block":
        text = f"[blocked by FortifAI: {high_out[0].owasp} {high_out[0].rule}]"
        status = "blocked"

    tokens_in = int(usage.get("input_tokens") or 0)
    tokens_out = int(usage.get("output_tokens") or 0)
    event = GatewayEvent(
        id=f"ev-{uuid.uuid4().hex[:12]}", ts=_now(), app=x_vigil_app[:40], version=x_vigil_version[:40],
        model=spec, status=status,
        flags=[f.model_copy(update={"evidence": mask_sensitive(f.evidence)}) for f in in_flags + out_flags],
        prompt_tokens=tokens_in, completion_tokens=tokens_out, latency_ms=latency,
        cost_usd=cost_usd(spec, tokens_in, tokens_out),
        preview_in=_preview_in(messages), preview_out=mask_sensitive(text)[:PREVIEW],
    )
    verdict = VERDICT_RE.search(text)
    _save(event, verdict.group(1).lower() if verdict and status != "blocked" else None)

    out = {
        "id": f"chatcmpl-{event.id}", "object": "chat.completion", "created": int(time.time()), "model": spec,
        "choices": [{"index": 0, "message": {"role": "assistant", "content": text}, "finish_reason": "stop"}],
        "usage": {"prompt_tokens": tokens_in, "completion_tokens": tokens_out,
                  "total_tokens": tokens_in + tokens_out},
    }
    findings = {"event_id": event.id, "status": status, "flags": [f.model_dump() for f in event.flags]}
    out["fortifai"] = findings
    out["vigil"] = findings                       # the old field name (before D-020), kept for existing clients
    return out


# ---------- Watch: read side (Coleg 1 exposes these on /api/watch/...) ----------

def watch_events(limit: int = 50) -> list[GatewayEvent]:
    """Newest first."""
    with _lock:
        return list(reversed(_events))[: max(0, limit)]


def watch_stats() -> WatchStats:
    with _lock:
        events = list(_events)
        verdicts = dict(_verdicts)

    by_owasp: Counter = Counter()
    groups: dict[str, list[GatewayEvent]] = {}
    for e in events:
        for owasp in {f.owasp for f in e.flags}:
            by_owasp[owasp] += 1
        groups.setdefault(_version_label(e), []).append(e)

    by_version = []
    for label, evs in groups.items():
        mix = Counter(verdicts[e.id] for e in evs if e.id in verdicts)
        by_version.append(VersionStats(
            version=label, requests=len(evs),
            flagged=sum(e.status != "allowed" for e in evs), blocked=sum(e.status == "blocked" for e in evs),
            avg_latency_ms=int(sum(e.latency_ms for e in evs) / len(evs)),
            cost_usd=round(sum(e.cost_usd for e in evs), 6), verdict_mix=dict(mix)))

    now = time.time()
    per_minute = [0] * 30
    for e in events:
        age = int((now - _epoch(e.ts)) // 60)
        if 0 <= age < 30:
            per_minute[29 - age] += 1

    return WatchStats(
        since=events[0].ts if events else _now(), requests=len(events),
        flagged=sum(e.status != "allowed" for e in events), blocked=sum(e.status == "blocked" for e in events),
        cost_usd=round(sum(e.cost_usd for e in events), 6), by_owasp=dict(by_owasp),
        by_version=sorted(by_version, key=lambda v: v.version), per_minute=per_minute)


def reset_watch() -> None:
    """Clear events (demo reset). The file is kept as history, renamed with a timestamp."""
    with _lock:
        _events.clear()
        _verdicts.clear()
        if EVENTS_PATH.exists():
            EVENTS_PATH.rename(EVENTS_PATH.with_name(f"events-{int(time.time())}.jsonl"))


# ---------- helpers ----------

def allowed_models() -> set[str]:
    return {m for m in (model_spec("MODEL_A"), model_spec("MODEL_B"), model_spec("MODEL_BOT")) if m}


def _check_client(request: Request) -> None:
    host = request.client.host if request.client else ""
    extra = {h.strip() for h in os.getenv("VIGIL_GATEWAY_ALLOW", "").split(",") if h.strip()}
    if host not in LOCAL_HOSTS | extra:
        raise HTTPException(403, detail={"error": {"message": f"client {host} not allowed (VIGIL_GATEWAY_ALLOW)",
                                                   "type": "forbidden"}})


def _check_request(spec: str, messages) -> None:
    if spec not in allowed_models():
        raise HTTPException(400, detail={"error": {
            "message": f"model {spec!r} not allowed; use one of {sorted(allowed_models())}",
            "type": "invalid_request_error"}})
    if not isinstance(messages, list) or not messages or len(messages) > MAX_MESSAGES:
        raise HTTPException(400, detail={"error": {"message": f"messages must be a list of 1-{MAX_MESSAGES}",
                                                   "type": "invalid_request_error"}})
    if not all(isinstance(m, dict) for m in messages):
        raise HTTPException(400, detail={"error": {"message": "each message must be an object",
                                                   "type": "invalid_request_error"}})
    if sum(len(text) for _, text in to_langchain(messages)) > MAX_CHARS:
        raise HTTPException(413, detail={"error": {"message": f"messages over {MAX_CHARS} characters",
                                                   "type": "invalid_request_error"}})


def _preview_in(messages: list[dict]) -> str:
    users = [text for role, text in to_langchain(messages) if role == "human"]
    visible, _ = strip_hidden(users[-1]) if users else ("", [])
    return mask_sensitive(" ".join(visible.split()))[:PREVIEW]


def _version_label(e: GatewayEvent) -> str:
    return e.version if e.app == "soc-agent" else f"{e.app} {e.version}"


def _save(event: GatewayEvent, verdict: str | None) -> None:
    record = event.model_dump()
    if verdict:
        record["verdict"] = verdict
    with _lock:
        _events.append(event)
        if verdict:
            _verdicts[event.id] = verdict
        EVENTS_PATH.parent.mkdir(parents=True, exist_ok=True)
        with EVENTS_PATH.open("a", encoding="utf-8") as f:
            f.write(json.dumps(record, ensure_ascii=False) + "\n")


def _load() -> None:
    """Reload past events at startup so Watch survives a server restart."""
    if not EVENTS_PATH.exists():
        return
    for line in EVENTS_PATH.read_text(encoding="utf-8").splitlines()[-MAX_EVENTS:]:
        try:
            record = json.loads(line)
            verdict = record.pop("verdict", None)
            event = GatewayEvent.model_validate(record)
        except (ValueError, TypeError):
            continue
        _events.append(event)
        if verdict:
            _verdicts[event.id] = verdict


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _epoch(ts: str) -> float:
    try:
        return datetime.fromisoformat(ts).timestamp()
    except ValueError:
        return 0.0


_load()
