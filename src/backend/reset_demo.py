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
        res = call("POST", "/api/demo/reset")          # the same as the Reset demo button in the console (D-023)
    except urllib.error.HTTPError as e:
        hint = " (run this on the demo laptop: reset routes are laptop-only)" if e.code == 403 else ""
        print(f"NOT READY: reset failed with HTTP {e.code}{hint}")
        return 1
    print(f"backend {BASE} | latest run {res['latest_run']} | Attacks, Traffic, room game emptied | Guard OFF")
    if res["problems"]:
        print("NOT READY:\n  - " + "\n  - ".join(res["problems"]))
        return 1
    print("READY")
    return 0

if __name__ == "__main__":
    sys.exit(main())
