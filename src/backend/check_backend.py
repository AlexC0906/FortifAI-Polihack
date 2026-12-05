"""Quick end-to-end check against a running server (no extra packages needed).

    1) start the server:  uvicorn app:app --reload --host 0.0.0.0 --port 8000
    2) in another terminal: python check_backend.py
"""

import json
import sys
import time
import urllib.request

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8000"


def call(method, path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(BASE + path, data=data, method=method,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode())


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
    print("report:", f"{BASE}/api/report/{run_id}")
    print("ALL OK")


if __name__ == "__main__":
    main()
