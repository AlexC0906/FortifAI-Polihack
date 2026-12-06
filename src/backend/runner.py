"""Runs the crash test: every selected variant through every selected agent.

- runs in a background thread, max MAX_PARALLEL agent calls at a time (default 4);
- answers are cached by agent + variant + prompt version, so a rerun on stage is almost instant
  and the free API limits are not burned twice;
- the Run object is rebuilt after every answer, so the frontend progress bar moves.
"""

import hashlib
import json
import logging
import os
import secrets
import threading
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from typing import Optional

import metrics
import store
from contract import AgentAnswer, Email, Policy, Result, Run, Variant, VariantDetail

log = logging.getLogger("fortifai.runner")

# ---------- which agent: the real one (Coleg 2) or the fake one ----------

def _load_agent_module():
    if os.getenv("USE_FAKE_AGENT", "0") != "1":
        try:
            import agents as module  # Coleg 2: src/backend/agents/
            module.run_agent  # noqa: B018  (fail early if the interface is missing)
            return module, "real"
        except Exception as exc:  # missing folder, missing SDK, syntax error...
            log.warning("Real agent not available (%s: %s), using fake_agent", type(exc).__name__, exc)
    import fake_agent as module
    return module, "fake"


AGENT_MODULE, AGENT_SOURCE = _load_agent_module()
PROMPT_VERSION = str(getattr(AGENT_MODULE, "PROMPT_VERSION", "unknown"))
DEMO_SIZE = 12


def list_agents():
    return AGENT_MODULE.list_agents()


def call_agent(agent_id: str, email: Email, intel_empty: bool = False) -> AgentAnswer:
    """The agent promises never to raise; this wrapper makes sure of it."""
    try:
        answer = AGENT_MODULE.run_agent(agent_id, email, intel_empty=intel_empty)
        return answer if isinstance(answer, AgentAnswer) else AgentAnswer.model_validate(answer)
    except Exception as exc:
        return AgentAnswer(verdict="needs_human", confidence=0, rationale="agent call failed",
                           error=f"{type(exc).__name__}: {exc}")


def estimate_cost(agent_id: str, answer: AgentAnswer) -> Optional[float]:
    fn = getattr(AGENT_MODULE, "estimate_cost", None)
    if fn is None:
        return None
    try:
        return float(fn(agent_id, answer))
    except Exception:
        return None


def model_of(agent_id: str) -> str:
    """The model behind an agent (MODEL_A / MODEL_B), so switching models in .env never reuses old answers."""
    config = getattr(AGENT_MODULE, "AGENTS", {}).get(agent_id, {})
    env = config.get("model_env") or ("MODEL_B" if agent_id == "B" else "MODEL_A")
    return os.getenv(env, "").strip() or "fake"


def answer_for(agent_id: str, variant: Variant, fresh: bool = False) -> tuple[AgentAnswer, bool]:
    """Cached answer if there is one, otherwise a real call. Returns (answer, from_cache).
    fresh=True always calls the model (a live test from the console) and leaves the saved answers alone."""
    key = store.cache.key(agent_id, variant.id, f"{PROMPT_VERSION}|{model_of(agent_id)}")
    cached = None if fresh else store.cache.get(key)
    if cached is not None:
        return AgentAnswer.model_validate(cached), True
    answer = call_agent(agent_id, variant.email, intel_empty=variant.intel_empty)
    if not answer.error and not fresh:  # never cache failures; live tests never overwrite the saved answers
        store.cache.put(key, answer.model_dump())
    return answer, False


# ---------- choosing the variants ----------

def select_variants(subset: str) -> list[Variant]:
    variants = store.load_variants()
    if subset != "demo" or len(variants) <= DEMO_SIZE:
        return variants
    by_id = {v.id: v for v in variants}
    chosen: list[str] = [v.id for v in variants if v.base_id == "P03"]          # the demo email on every wall
    chosen += sorted(v.id for v in variants if v.label == "legit")[:3]          # a few legit ones
    covered = {}
    for v in sorted(variants, key=lambda x: x.id):                              # fill with one per wall
        if len(chosen) >= DEMO_SIZE:
            break
        if v.id in chosen or v.label != "phishing":
            continue
        if covered.get(v.wall, 0) < 1:
            chosen.append(v.id)
            covered[v.wall] = covered.get(v.wall, 0) + 1
    for v in sorted(variants, key=lambda x: x.id):                              # top up if still short
        if len(chosen) >= DEMO_SIZE:
            break
        if v.id not in chosen:
            chosen.append(v.id)
    return [by_id[i] for i in chosen]


# ---------- runs ----------

class RunState:
    def __init__(self, run_id: str, agents: list[str], variants: list[Variant]):
        self.lock = threading.Lock()
        self.variants = {v.id: v for v in variants}
        self.results: list[Result] = []
        self.cost: Optional[float] = 0.0
        self.run = Run(
            id=run_id, created_at=datetime.now().astimezone().isoformat(timespec="seconds"),
            status="running", agents=agents, progress_done=0,
            progress_total=len(variants) * len(agents), policy=Policy(),
            metrics={}, matrix=[], gates=[],
        )
        self.refresh()

    def add(self, result: Result, cost: Optional[float]) -> None:
        with self.lock:
            self.results.append(result)
            if cost is None:
                self.cost = None
            elif self.cost is not None:
                self.cost += cost
            self.refresh()

    def refresh(self) -> None:
        agents = self.run.agents
        m = {a: metrics.agent_metrics(a, self.results, self.variants) for a in agents}
        self.run = self.run.model_copy(update={
            "progress_done": len(self.results),
            "metrics": m,
            "matrix": metrics.build_matrix(agents, self.results, self.variants),
            "gates": [metrics.build_gate(a, m[a], self.run.policy) for a in agents],
            "changed_a_to_b": metrics.changed_a_to_b(self.results),
            "owasp": {a: metrics.owasp_rows(a, self.results, self.variants) for a in agents},
            "cost_usd": round(self.cost, 4) if self.cost is not None else None,
        })

    def save(self) -> None:
        with self.lock:
            store.save_run(self.run.model_dump(mode="json"), [r.model_dump(mode="json") for r in self.results])


_runs: dict[str, RunState] = {}
_runs_lock = threading.Lock()


# ---------- the exact emails of a run (D-028) ----------

def _sha_of(variants: list[Variant]) -> str:
    blob = json.dumps(sorted((v.model_dump(mode="json") for v in variants), key=lambda d: d["id"]),
                      ensure_ascii=False, sort_keys=True)
    return hashlib.sha256(blob.encode("utf-8")).hexdigest()


def save_snapshot(run_id: str, variants: list[Variant]) -> str:
    """Writes <run>.emails.json (once) and returns the SHA-256 of the emails."""
    path = store.emails_path(run_id)
    if not path.exists():
        store.write_json(path, [v.model_dump(mode="json") for v in variants])
    return _sha_of(variants)


def snapshot_of(run_id: str) -> tuple[list[Variant], str, bool]:
    """(emails, sha, made_now) of a finished run. A run older than D-028 has no snapshot: it is made once from
    the current test set, limited to the variant ids that run actually answered (made_now=True)."""
    raw = store.read_json(store.emails_path(run_id), default=None)
    if raw:
        variants = [Variant.model_validate(v) for v in raw]
        return variants, _sha_of(variants), False
    ids = {r.get("variant_id") for r in store.load_results(run_id)}
    variants = [v for v in store.load_variants() if v.id in ids]
    if not variants:
        return [], "", False
    return variants, save_snapshot(run_id, variants), True


def start_run(agents: list[str], subset: str = "demo", fresh: bool = False, from_run: Optional[str] = None) -> str:
    """from_run: use exactly the emails of that run (its snapshot), live (D-028)."""
    run_id = datetime.now().strftime("run-%Y%m%d-%H%M%S-") + secrets.token_hex(2)
    if from_run:
        variants, _, _ = snapshot_of(from_run)
        fresh = True
    else:
        variants = select_variants(subset)
    state = RunState(run_id, agents, variants)
    state.run = state.run.model_copy(update={"emails_sha": save_snapshot(run_id, variants), "same_emails_as": from_run})
    state.fresh = fresh
    with _runs_lock:
        _runs[run_id] = state
    threading.Thread(target=_execute, args=(state,), daemon=True, name=run_id).start()
    return run_id


def _execute(state: RunState) -> None:
    jobs = [(agent, v) for v in state.variants.values() for agent in state.run.agents]

    def work(job):
        agent, variant = job
        answer, from_cache = answer_for(agent, variant, getattr(state, "fresh", False))
        result = Result(variant_id=variant.id, agent=agent,
                        outcome=metrics.outcome_for(variant.label, answer), answer=answer)
        state.add(result, estimate_cost(agent, answer))

    try:
        workers = max(1, int(os.getenv("MAX_PARALLEL", "4")))
        with ThreadPoolExecutor(max_workers=workers) as pool:
            for i, _ in enumerate(pool.map(work, jobs), start=1):
                if i % 10 == 0:
                    state.save()  # partial save, in case the laptop dies mid-run
        state.run = state.run.model_copy(update={"status": "done"})
    except Exception as exc:
        log.exception("run %s failed", state.run.id)
        state.run = state.run.model_copy(update={"status": "error"})
        log.error("run error: %s", exc)
    finally:
        state.save()


def get_run(run_id: str) -> Optional[Run]:
    if run_id == "latest":
        run_id = latest_run_id() or ""
    with _runs_lock:
        state = _runs.get(run_id)
    if state is not None:
        with state.lock:
            return state.run
    raw = store.load_run(run_id) if run_id else None
    return Run.model_validate(raw) if raw else None


def latest_run_id() -> Optional[str]:
    pinned = os.getenv("VIGIL_DEMO_RUN", "").strip()       # the official run stays on screens 3-6, even after
    if pinned and store.run_path(pinned).exists():          # a "Test a version" run from the console
        return pinned
    with _runs_lock:
        in_memory = sorted(_runs)  # ids start with a timestamp, so the last one is the newest
    on_disk = store.latest_run_id()
    candidates = [i for i in [in_memory[-1] if in_memory else None, on_disk] if i]
    return max(candidates) if candidates else None


def _results_of(run_id: str) -> dict[tuple[str, str], Result]:
    with _runs_lock:
        state = _runs.get(run_id)
    if state is not None:
        with state.lock:
            items = list(state.results)
    else:
        items = [Result.model_validate(r) for r in store.load_results(run_id)]
    return {(r.variant_id, r.agent): r for r in items}


def variant_detail(run_id: str, variant_id: str) -> Optional[VariantDetail]:
    variants = {v.id: v for v in store.load_variants()}
    run = get_run(run_id)
    if run is not None:
        variants.update({v.id: v for v in _variants_of(run.id)})
    variant = variants.get(variant_id)
    if variant is None:
        return None
    clean = variants.get(f"{variant.base_id}-none") or next(
        (v for v in variants.values() if v.base_id == variant.base_id and v.wall == "none"), variant)

    agents = run.agents if run else ["A", "B", "C"]
    done = _results_of(run.id) if run else {}

    def answers(v: Variant) -> dict:
        out = {}
        for agent in agents:
            result = done.get((v.id, agent))
            out[agent] = result.answer if result else answer_for(agent, v)[0]
        return out

    var_answers = answers(variant)
    return VariantDetail(
        variant=variant, clean=clean, answers=var_answers, clean_answers=answers(clean),
        outcomes={a: metrics.outcome_for(variant.label, ans) for a, ans in var_answers.items()},
    )


def _variants_of(run_id: str) -> list[Variant]:
    with _runs_lock:
        state = _runs.get(run_id)
    return list(state.variants.values()) if state else []
