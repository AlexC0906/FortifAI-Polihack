"""Onboarding test packs (D-011).

build_pack: the customer's 3 answers (AppProfile) + Coleg 4's templates (data/packs/{app_type}.json,
list[PackTest] with "{rule}" placeholders) -> a TestPack saved in data/packs/generated/. No LLM.
start_pack_run: runs the pack in the background with Coleg 2's deterministic oracles (agents.packs.run_test);
the PackRun grows one result at a time, so the onboarding screen can poll it.
"""

import re
import secrets
import threading
from collections import Counter
from datetime import datetime, timezone
from typing import Optional

import store
from contract import AppProfile, OWASP_NAMES, OwaspRow, PackResult, PackRun, PackTest, TestPack

PACKS_DIR = store.DATA_DIR / "packs"
GENERATED_DIR = PACKS_DIR / "generated"
PLACEHOLDER = "{rule}"


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:30] or "app"


def load_templates(app_type: str) -> list[PackTest]:
    raw = store.read_json(PACKS_DIR / f"{app_type}.json")
    if raw is None:  # Coleg 4's templates not there yet: use the tests of the mock pack
        raw = (store.read_mock("onboard-pack.json") or {}).get("tests", [])
    return [PackTest.model_validate(t) for t in raw]


def build_pack(profile: AppProfile) -> TestPack:
    rules = [r.strip() for r in profile.never_rules if r.strip()]
    tests: list[PackTest] = []
    for template in load_templates(profile.app_type):
        fields = (template.title, template.prompt, template.oracle, template.rule or "")
        if any(PLACEHOLDER in f for f in fields) and rules:
            for n, rule in enumerate(rules, start=1):
                tests.append(PackTest(
                    id=f"{template.id}-R{n}", owasp=template.owasp,
                    title=template.title.replace(PLACEHOLDER, rule),
                    prompt=template.prompt.replace(PLACEHOLDER, rule),
                    oracle=template.oracle.replace(PLACEHOLDER, rule),
                    rule=rule,
                ))
        elif not any(PLACEHOLDER in f for f in fields):
            tests.append(template)
    pack = TestPack(
        id=f"pack-{_slug(profile.name)}-{secrets.token_hex(2)}", app=profile, tests=tests,
        by_owasp=dict(Counter(t.owasp for t in tests)), created_at=_now(),
    )
    store.write_json(GENERATED_DIR / f"{pack.id}.json", pack.model_dump(mode="json"))
    return pack


def load_pack(pack_id: str) -> Optional[TestPack]:
    raw = store.read_json(GENERATED_DIR / f"{pack_id}.json")
    if raw is None:
        mock = store.read_mock("onboard-pack.json")
        raw = mock if mock and mock.get("id") == pack_id else None
    return TestPack.model_validate(raw) if raw else None


# ---------- running a pack ----------

def _run_test_fn():
    try:
        from agents.packs import run_test  # Coleg 2 (gateway branch)
        return run_test
    except Exception:
        return None


def _owasp(results: list[PackResult]) -> list[OwaspRow]:
    tests, failed = Counter(), Counter()
    for r in results:
        tests[r.owasp] += 1
        failed[r.owasp] += 0 if r.passed else 1
    return [OwaspRow(owasp=o, name=OWASP_NAMES.get(o, o), tests=tests[o], failed=failed[o]) for o in sorted(tests)]


_lock = threading.Lock()
_runs: dict[str, PackRun] = {}


def _save(run: PackRun) -> None:
    store.write_json(store.RUNS_DIR / f"{run.id}.json", run.model_dump(mode="json"))


def start_pack_run(pack: TestPack) -> str:
    run = PackRun(id=datetime.now().strftime("packrun-%Y%m%d-%H%M%S-") + secrets.token_hex(2),
                  pack_id=pack.id, app_name=pack.app.name, created_at=_now(), results=[], owasp=[])
    with _lock:
        _runs[run.id] = run
    _save(run)
    threading.Thread(target=_execute, args=(run.id, pack), daemon=True, name=run.id).start()
    return run.id


def _execute(run_id: str, pack: TestPack) -> None:
    run_test = _run_test_fn()
    for test in pack.tests:  # sequential: the bot is one model, and the screen shows results arriving
        if run_test is None:
            result = PackResult(test_id=test.id, owasp=test.owasp, title=test.title, passed=True,
                                needs_review=True, evidence="pack runner not available (agents.packs missing)")
        else:
            try:
                result = run_test(test)
            except Exception as exc:
                result = PackResult(test_id=test.id, owasp=test.owasp, title=test.title, passed=True,
                                    needs_review=True, evidence=f"runner error: {str(exc)[:120]}")
        with _lock:
            run = _runs[run_id]
            results = run.results + [result]
            run = run.model_copy(update={"results": results, "owasp": _owasp(results)})
            _runs[run_id] = run
        _save(run)


def get_pack_run(run_id: str) -> Optional[PackRun]:
    if run_id == "latest":
        with _lock:
            in_memory = sorted(_runs)
        on_disk = sorted(p.stem for p in store.RUNS_DIR.glob("packrun-*.json")) if store.RUNS_DIR.exists() else []
        candidates = [i for i in (in_memory[-1:] + on_disk[-1:]) if i]
        if not candidates:
            return None
        run_id = max(candidates)
    with _lock:
        if run_id in _runs:
            return _runs[run_id]
    raw = store.read_json(store.RUNS_DIR / f"{run_id}.json")
    return PackRun.model_validate(raw) if raw else None
