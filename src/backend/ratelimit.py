"""In-memory sliding-window rate limit, per client IP. No dependency, no storage (resets on restart).

    from ratelimit import RateLimit
    PLAY = RateLimit(per_minute=30)
    PLAY.check(request)          # raises HTTPException 429 with Retry-After when over the limit

Used by gateway.py on /v1 (clients outside this laptop) and meant for /api/play/answer (T49, Coleg 1).
"""

import threading
import time
from collections import deque

from fastapi import HTTPException, Request


class RateLimit:
    def __init__(self, per_minute: int, exempt: set[str] | None = None):
        self.per_minute, self.exempt = per_minute, exempt or set()
        self._hits: dict[str, deque[float]] = {}
        self._lock = threading.Lock()

    def check(self, request: Request) -> None:
        host = request.client.host if request.client else "unknown"
        if host in self.exempt:
            return
        now = time.monotonic()
        with self._lock:
            hits = self._hits.setdefault(host, deque())
            while hits and now - hits[0] > 60:
                hits.popleft()
            if len(hits) >= self.per_minute:
                retry = int(60 - (now - hits[0])) + 1
                raise HTTPException(429, headers={"Retry-After": str(retry)}, detail={"error": {
                    "message": f"rate limit: {self.per_minute} requests a minute, retry in {retry} s",
                    "type": "rate_limit_error"}})
            hits.append(now)
            if len(self._hits) > 10_000:              # many spoofed hosts: forget the idle ones
                for h in [h for h, d in self._hits.items() if not d or now - d[-1] > 60]:
                    del self._hits[h]
