"""Request guards (T49): mask personal data in logs, rate limits, max body size.

mask(text)            IBAN / CNP / email -> masked, for anything we store or show (gateway previews, flags)
GuardMiddleware       pure ASGI: body over MAX_BODY -> 413, too many requests per client -> 429

Env (all optional):
  VIGIL_MAX_BODY_KB=256        largest request body accepted
  VIGIL_RATE_V1=60             /v1/* requests per minute per remote client
  VIGIL_RATE_V1_LOCAL=600      /v1/* per minute from this laptop (the runner's agents go through it)
  VIGIL_RATE_PLAY=30           /api/play/answer per minute per phone
"""

import json
import os
import threading
import time
from collections import deque

from detectors import mask_sensitive

LOCAL_HOSTS = {"127.0.0.1", "::1", "localhost"}
WINDOW_SECONDS = 60


def _env_int(name: str, default: int) -> int:
    try:
        return max(1, int(os.getenv(name, "") or default))
    except ValueError:
        return default


MAX_BODY = _env_int("VIGIL_MAX_BODY_KB", 256) * 1024


# ---------- masking ----------
# One implementation for the whole app (T49, tested in test_detectors.py): IBAN keeps its last 4 digits,
# CNP its first digit, an email its first letter and domain.
mask = mask_sensitive


# ---------- rate limit ----------

class RateLimiter:
    """Sliding window per key, in memory (one demo server, so no shared store needed)."""

    def __init__(self) -> None:
        self._hits: dict[str, deque] = {}
        self._lock = threading.Lock()

    def allow(self, key: str, limit: int) -> tuple[bool, int]:
        """(allowed, seconds until a slot frees up)."""
        now = time.monotonic()
        with self._lock:
            hits = self._hits.setdefault(key, deque())
            while hits and now - hits[0] >= WINDOW_SECONDS:
                hits.popleft()
            if len(hits) >= limit:
                return False, max(1, int(WINDOW_SECONDS - (now - hits[0])) + 1)
            hits.append(now)
            if len(self._hits) > 10_000:          # forget idle clients so the dict cannot grow forever
                for k in [k for k, v in self._hits.items() if not v]:
                    del self._hits[k]
            return True, 0


limiter = RateLimiter()


def rate_limit_for(path: str, host: str) -> tuple[str, int] | None:
    """(bucket, limit) for a path, or None when the path is not limited."""
    if path.startswith("/v1/"):
        if host in LOCAL_HOSTS:
            return "v1-local", _env_int("VIGIL_RATE_V1_LOCAL", 600)
        return "v1", _env_int("VIGIL_RATE_V1", 60)
    if path.startswith("/c/"):                       # FortifAI Connect proxy (customer apps)
        return "connect", _env_int("VIGIL_RATE_CONNECT", 600)
    if path == "/api/play/answer":
        return "play", _env_int("VIGIL_RATE_PLAY", 30)
    return None


def status() -> dict:
    """Shown on /api/health: the limits in force and, per bucket, how many clients and the fullest window.
    Totals only: no client IPs (anyone on the hotspot can read /api/health)."""
    now = time.monotonic()
    windows: dict = {}
    with limiter._lock:
        for k, v in limiter._hits.items():
            used = sum(1 for t in v if now - t < WINDOW_SECONDS)
            if used:
                w = windows.setdefault(k.split("|", 1)[0], {"clients": 0, "busiest": 0})
                w["clients"] += 1
                w["busiest"] = max(w["busiest"], used)
    return {"max_body_kb": MAX_BODY // 1024, "play_per_min": _env_int("VIGIL_RATE_PLAY", 30),
            "v1_per_min": _env_int("VIGIL_RATE_V1", 60), "windows": windows}

# ---------- ASGI middleware ----------

class _TooLarge(Exception):
    pass


class GuardMiddleware:
    def __init__(self, app) -> None:
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)

        host = (scope.get("client") or ("", 0))[0]
        rule = rate_limit_for(scope.get("path", ""), host)
        if rule and scope.get("method") != "OPTIONS":
            bucket, limit = rule
            ok, retry = limiter.allow(f"{bucket}|{host}", limit)
            if not ok:
                return await _reply(send, 429, f"too many requests: max {limit} per minute", retry)

        length = dict(scope.get("headers") or []).get(b"content-length")
        if length is not None:
            try:
                if int(length) > MAX_BODY:
                    return await _reply(send, 413, f"request body over {MAX_BODY // 1024} KB")
            except ValueError:
                return await _reply(send, 400, "bad Content-Length")

        # chunked bodies have no Content-Length: count bytes as they arrive
        received = 0
        started = False

        async def counting_receive():
            nonlocal received
            message = await receive()
            if message["type"] == "http.request":
                received += len(message.get("body", b""))
                if received > MAX_BODY:
                    raise _TooLarge()
            return message

        async def tracking_send(message):
            nonlocal started
            if message["type"] == "http.response.start":
                started = True
            await send(message)

        try:
            await self.app(scope, counting_receive, tracking_send)
        except _TooLarge:
            if not started:
                await _reply(send, 413, f"request body over {MAX_BODY // 1024} KB")


async def _reply(send, status: int, message: str, retry_after: int = 0) -> None:
    body = json.dumps({"detail": message, "error": {"message": message, "type": "vigil_guard"}}).encode()
    headers = [(b"content-type", b"application/json"), (b"content-length", str(len(body)).encode())]
    if retry_after:
        headers.append((b"retry-after", str(retry_after).encode()))
    await send({"type": "http.response.start", "status": status, "headers": headers})
    await send({"type": "http.response.body", "body": body})
