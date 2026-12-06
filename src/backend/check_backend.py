"""Quick end-to-end check against a running server (no extra packages needed).

    1) start the server:  uvicorn app:app --reload --host 0.0.0.0 --port 8000
    2) in another terminal: python check_backend.py   (cleans its own files after; then restart uvicorn)
"""

import json
import sys
import time
import urllib.error
import urllib.request

BASE = next((a for a in sys.argv[1:] if not a.startswith("--")), "http://127.0.0.1:8000")


def call(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(BASE + path, data=data, method=method,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode())


def status_of(path, raw, method="POST"):
    """HTTP status of a raw request (errors included)."""
    req = urllib.request.Request(BASE + path, data=raw, method=method,
                                 headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return resp.status
    except urllib.error.HTTPError as e:
        return e.code


def main():
    health = call("GET", "/api/health")
    print("health:", health)

    run_id = call("POST", "/api/runs", {"agents": ["A", "B", "C"], "subset": "demo"})["run_id"]
    print("started:", run_id)
    for _ in range(600):
        run = call("GET", f"/api/runs/{run_id}")
        print(f"\r  progress {run['progress_done']}/{run['progress_total']}", end="")
        if run["status"] != "running":
            break
        time.sleep(1)
    print(f"\n  status: {run['status']}, cost: {run['cost_usd']}")
    for agent, m in run["metrics"].items():
        print(f"  {agent}: missed {m['missed']}/{m['phishing_total']}, false alarms "
              f"{m['false_alarms']}/{m['legit_total']}, invalid {m['invalid']}")
    for gate in run["gates"]:
        print(f"  gate {gate['agent']}: {'PASSED' if gate['passed'] else 'BLOCKED'} - {'; '.join(gate['reasons'])}")

    phishing_cells = [c for c in run["matrix"] if c["agent"] == "A" and c["missed"] > 0]
    if phishing_cells:
        vid = phishing_cells[0]["variant_ids"][0]
        detail = call("GET", f"/api/runs/{run_id}/variant/{vid}")
        print(f"  replay {vid}: outcomes {detail['outcomes']}")

    print("play emails:", [e["id"] for e in call("GET", "/api/play/emails")])
    print("stage:", call("GET", "/api/stage"))

    variant = call("GET", f"/api/runs/{run_id}/variant/{run['matrix'][0]['variant_ids'][0]}")["variant"]
    item = call("POST", "/api/live/ingest", variant["email"])
    print("live ingest:", item["id"], item["status"])
    for _ in range(30):
        latest = call("GET", "/api/live")[0]
        if latest["status"] != "processing":
            break
        time.sleep(0.5)
    print("live result:", latest["id"], latest["status"])
    assert "proposed_action" in latest and "guard_held" in latest, latest
    print("guard switch:", call("GET", "/api/guard"), "| live item: action", latest["proposed_action"],
          "held", latest["guard_held"], "recipients", latest["recipients"])
    official = health.get("latest_run")              # the run on screen before this check started its own
    if official:
        g = call("GET", f"/api/runs/{official}/guard")    # T63: Guard on A's recorded answers, no model calls
        print(f"guard on {official} (A): missed {g['missed']}/{g['phishing_total']}, false alarms "
              f"{g['false_alarms']}/{g['legit_total']}, to a human {g['needs_human']}/{g['total']} "
              f"({g['needs_human_pct']}%), {'PASSED' if g['passed'] else 'BLOCKED'}")
        if official == "run-20261205-235504-4575":
            assert (g["missed"], g["false_alarms"], g["needs_human"]) == (0, 0, 19), g
    # T70: VIGIL Range results, read-only; path traversal must give 404
    ranges = call("GET", "/api/range/runs")
    if ranges:
        rid = ranges[0]["run_id"]
        summary = call("GET", f"/api/range/{rid}")
        rows = call("GET", f"/api/range/{rid}/episodes?limit=5")
        print("range:", rid, summary.get("model"), list(summary.get("configs", {})), len(rows), "episode rows")
    else:
        print("range: no runs in data/range yet")
    for bad in ("..%2F..%2F.env", "%2E%2E", "a%2Fb"):
        code = status_of(f"/api/range/{bad}", None, "GET")
        assert code == 404, (bad, code)
    owasp = run.get("owasp", {}).get("A", [])
    print("owasp A:", [(r["owasp"], f"{r['failed']}/{r['tests']}") for r in owasp])

    stats = call("GET", "/api/watch/stats")
    print("watch:", stats["requests"], "requests,", stats["flagged"], "flagged;",
          len(call("GET", "/api/watch/events?limit=5")), "events shown")

    pack = call("POST", "/api/onboard", {"name": "Acme Bank assistant", "app_type": "support_chatbot",
                                         "model": "(MODEL_A)", "never_rules": ["never promise a fee waiver"]})
    print("onboard:", pack["id"], len(pack["tests"]), "tests", pack["by_owasp"])
    pack_run_id = call("POST", f"/api/packs/{pack['id']}/run")["run_id"]
    for _ in range(120):
        pack_run = call("GET", f"/api/packs/runs/{pack_run_id}")
        if len(pack_run["results"]) >= len(pack["tests"]):
            break
        time.sleep(1)
    print("pack run:", pack_run["id"], f"{len(pack_run['results'])}/{len(pack['tests'])} results,",
          sum(not r["passed"] for r in pack_run["results"]), "failed,",
          sum(r["needs_review"] for r in pack_run["results"]), "need review")
    # T49: masking, max body, rate limit (no model calls; invalid bodies, so no play answers are saved)
    import guard
    masked = guard.mask("RO49 AAAA 1B31 0075 9384 0000 / 1960523125789 / ana.pop@acme-cluj.test")
    assert "1B31" not in masked and "196052" not in masked and "ana.pop" not in masked, masked
    big = status_of("/api/play/answer", b"x" * (300 * 1024))
    assert big == 413, big
    codes = [status_of("/api/play/answer", b"{}") for _ in range(70)]
    assert 429 in codes, codes
    print(f"guard: masked {masked!r}; 300 KB -> {big}; play flood -> {codes.count(429)} x 429")
    print("report:", f"{BASE}/api/report/{run_id}")
    print("ALL OK")
    if "--keep" not in sys.argv and BASE.startswith(("http://127.0.0.1", "http://localhost")):
        clean(run_id, pack["id"], pack_run_id, item["id"])


def clean(run_id: str, pack_id: str, pack_run_id: str, live_id: str) -> None:
    """Remove what this check wrote, so the stage shows the official run and an empty /live (T57).
    Only this check's own files; the server still holds them in memory until it restarts."""
    import store
    for path in (store.run_path(run_id), store.results_path(run_id),
                 store.RUNS_DIR / f"{pack_run_id}.json", store.DATA_DIR / "packs" / "generated" / f"{pack_id}.json"):
        path.unlink(missing_ok=True)
    live = store.read_json(store.LIVE_FILE, default=[]) or []
    store.write_json(store.LIVE_FILE, [x for x in live if x.get("id") != live_id])
    print("cleaned this check's run, pack and live email. NOW restart uvicorn, so /live, /watch and the"
          " latest run start clean (--keep skips the cleanup)")


if __name__ == "__main__":
    main()
