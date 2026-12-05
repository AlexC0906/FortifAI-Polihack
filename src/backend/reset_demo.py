"""One command before every rehearsal and before going on stage (no model calls, cost 0).

    python reset_demo.py                       # backend on http://127.0.0.1:8000
    python reset_demo.py http://127.0.0.1:8000

Empties /live, the room totals on /stage and /watch, turns VIGIL Guard OFF (the demo starts with it off),
then checks that the screens will show the official run. Prints READY, or exactly what to fix.
Run it on the demo laptop: the reset routes accept only that laptop.
"""

import json
import sys
import urllib.error
import urllib.request

BASE = next((a for a in sys.argv[1:] if not a.startswith("--")), "http://127.0.0.1:8000").rstrip("/")
OFFICIAL = "run-20261205-235504-4575"   # V115: the run on slide 7 and in the demo


def call(method: str, path: str, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(BASE + path, data=data, method=method, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=15) as resp:
        return json.loads(resp.read() or b"{}")


def main() -> int:
    try:
        call("GET", "/api/health")
    except (urllib.error.URLError, OSError) as e:
        print(f"NOT READY: backend not reachable at {BASE} ({e}). Start it: uvicorn app:app --host 0.0.0.0 --port 8000")
        return 1
    try:
        call("POST", "/api/live/reset")
        call("POST", "/api/stage/reset")
        call("POST", "/api/watch/reset")
        call("POST", "/api/guard", {"on": False})
    except urllib.error.HTTPError as e:
        hint = " (run this on the demo laptop: reset routes are laptop-only)" if e.code == 403 else ""
        print(f"NOT READY: reset failed with HTTP {e.code}{hint}")
        return 1

    problems = []
    latest = call("GET", "/api/health").get("latest_run")
    if latest != OFFICIAL:
        problems.append(f"latest run is {latest}, not {OFFICIAL}: set VIGIL_DEMO_RUN={OFFICIAL} in .env, restart uvicorn")
    if call("GET", "/api/live"):
        problems.append("/live is not empty")
    stage = call("GET", "/api/stage")
    if stage["players"] or stage["answers"] or stage["revealed"]:
        problems.append(f"/stage not empty: {stage}")
    if call("GET", "/api/watch/stats")["requests"]:
        problems.append("/watch still counts requests")
    if call("GET", "/api/guard").get("on"):
        problems.append("Guard is still ON")
    if latest == OFFICIAL:
        g = call("GET", f"/api/runs/{OFFICIAL}/guard")
        if (g["missed_without_guard"], g["missed"], g["false_alarms"], g["needs_human"]) != (19, 0, 0, 19):
            problems.append(f"A + Guard on {OFFICIAL} is not 19 -> 0/60, 0/24, 19/84: {g}")

    print(f"backend {BASE} | latest run {latest} | /live empty | /stage 0 players | /watch 0 requests | Guard OFF")
    if problems:
        print("NOT READY:\n  - " + "\n  - ".join(problems))
        return 1
    print("READY")
    return 0


if __name__ == "__main__":
    sys.exit(main())
