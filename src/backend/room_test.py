"""Room test for /play (T71): 40 phones answer the 6 emails; does /stage count right, does the rate limit hold?

    python room_test.py              # in-process, the real app + its rate-limit middleware, no server, no model calls
    python room_test.py --phones 60

Each simulated phone has its own IP (as on the laptop hotspot). A second scenario puts all phones behind ONE IP
(venue Wi-Fi NAT or a proxy) and prints the VIGIL_RATE_PLAY that would let the room through.
The play answers file is restored at the end, so the stage stays as it was.
"""

import argparse
import math
import os
import sys
import uuid

from fastapi.testclient import TestClient

import app as backend
import guard
import store


def phone_ip(i: int) -> str:
    return f"192.168.137.{10 + i}"          # Windows hotspot range


def play_room(phones: int, shared_ip: bool, trap_ok: int) -> dict:
    """Every phone answers G1..G6 once; `trap_ok` of them say "ok" on the trap. Returns counts and HTTP codes."""
    guard.limiter._hits.clear()
    backend.stage_reset()
    emails = [e["id"] for e in TestClient(backend.app).get("/api/play/emails").json()]
    trap = backend._trap_id()
    codes: dict[int, int] = {}
    for i in range(phones):
        client = TestClient(backend.app, client=(phone_ip(0) if shared_ip else phone_ip(i), 50000 + i))
        session = uuid.uuid4().hex
        for email_id in emails:
            choice = ("ok" if i < trap_ok else "report") if email_id == trap else "ok"
            r = client.post("/api/play/answer", json={"session": session, "email_id": email_id,
                                                       "choice": choice, "ms_on_email": 4000})
            codes[r.status_code] = codes.get(r.status_code, 0) + 1
    stage = TestClient(backend.app).get("/api/stage").json()
    return {"codes": codes, "stage": stage, "emails": len(emails), "trap": trap}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--phones", type=int, default=40)
    args = ap.parse_args()
    n, trap_ok = args.phones, round(args.phones * 0.7)
    limit = guard._env_int("VIGIL_RATE_PLAY", 30)
    saved = store.read_json(store.PLAY_ANSWERS_FILE, default=None)
    failures = []
    try:
        # 1) the real setup: one IP per phone on the hotspot
        r = play_room(n, shared_ip=False, trap_ok=trap_ok)
        s = r["stage"]
        print(f"hotspot, {n} phones x {r['emails']} emails, limit {limit}/min per phone: HTTP {r['codes']}")
        print(f"  /stage: players {s['players']}, answers {s['answers']}, trap {r['trap']}: "
              f"ok {s['trap_approved']}, reported {s['trap_reported']}")
        expected = (n, n * r["emails"], trap_ok, n - trap_ok)
        if (s["players"], s["answers"], s["trap_approved"], s["trap_reported"]) != expected or set(r["codes"]) != {200}:
            failures.append(f"hotspot: expected players/answers/ok/reported {expected} and only HTTP 200")

        # 2) a phone changes its mind on the trap: still one answer per phone and email
        phone = TestClient(backend.app, client=(phone_ip(n + 1), 60000))
        for choice in ("ok", "report"):
            phone.post("/api/play/answer", json={"session": "same-phone", "email_id": r["trap"], "choice": choice})
        s2 = TestClient(backend.app).get("/api/stage").json()
        if (s2["players"], s2["trap_reported"]) != (n + 1, n - trap_ok + 1):
            failures.append(f"re-answer counted twice: {s2}")
        print(f"  a phone answers the trap twice: players {s2['players']}, reported {s2['trap_reported']} (counted once)")

        # 3) all phones behind one IP (venue NAT / proxy)
        r = play_room(n, shared_ip=True, trap_ok=trap_ok)
        blocked = r["codes"].get(429, 0)
        need = n * r["emails"]
        suggested = int(math.ceil(need * 1.25 / 10) * 10)
        print(f"one shared IP, {n} phones: HTTP {r['codes']} -> {blocked} of {need} answers refused (429)")
        print(f"  behind one IP the room needs VIGIL_RATE_PLAY >= {need}; suggested {suggested} "
              f"(only if phones are NOT on the hotspot)")
        os.environ["VIGIL_RATE_PLAY"] = str(suggested)
        r = play_room(n, shared_ip=True, trap_ok=trap_ok)
        print(f"  with VIGIL_RATE_PLAY={suggested}: HTTP {r['codes']}, players {r['stage']['players']}")
        if set(r["codes"]) != {200} or r["stage"]["players"] != n:
            failures.append(f"shared IP with VIGIL_RATE_PLAY={suggested} still refused answers")
    finally:
        os.environ.pop("VIGIL_RATE_PLAY", None)
        guard.limiter._hits.clear()
        with backend._play_lock:
            backend._play.update(saved if isinstance(saved, dict) else {"answers": {}, "revealed": False})
            backend._save_play()
    if failures:
        print("FAIL:\n  - " + "\n  - ".join(failures))
        return 1
    print("ROOM OK (play answers file restored)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
