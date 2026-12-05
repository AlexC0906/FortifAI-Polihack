# Now — Polihack

> Rewritten (not appended) at every sync and at the end of every work session. Max 40 lines.
> Last update: 2026-12-05 18:50 by Claude for Coleg 3 (security review + session end); rest from 16:30 replan

## Phase
3 Build. VIGIL scope narrowed (D-007) and trust model + roles for 5 set (D-008). Brief rewritten.

## Sprint goal
S1 (16:30 → 02:30): demo works end to end; full run cached as plan B.

## Done since last sync
- Research pass: V1–V72 in evidence.md (opened sources; E46–E58 statuses fixed).
- Key facts: Microsoft RCT 46% vs 17% (V22); same model <1%–97% bypass by prompt (V32); empty lookups push agents to dismiss (V70); Libra "Lia" insulted a customer (V64).
- business.md written: ICPs, offer, trust model, GTM, Patrocle (7.8 now → 8.6 with top moves).
- AEGIS-era docs moved to `docs/archive/` (`2026-12-04-*`).
- Coleg 3: 24 cases + 84 variants (with OWASP ids) + intel.json in main; SMTP live tested; `detectors.py` (T42) + 14 tests, 0 false LLM01 on legit; unseen attacks 10/22 first run → 18/22 after generic fixes (V95). `python check_data.py` checks it all. Labels await 2 human checks; play verdicts await agent A + API key.
- Security review (`.audit/2026-12-05-security-review.md`): detectors were quadratic (200 KB input froze them for minutes = gateway DoS) → now <1 s, 16 tests; `smtp_inbox.py` accepts only this laptop by default (`--allow <hacker IP>` on stage), max 10 emails/min, bodies capped at 20 000 chars.

## In progress (who → what → task ID)
- Coleg 1 → backend: API on mocks, runner, metrics, gate (T27)
- Coleg 2 → agent A + `lookup_indicator`, truth test (T21, T25)
- Coleg 3 → detectors into the gateway with Coleg 2 (T42), truth test (T25), play verdicts, live rehearsal (T30, T32)
- Coleg 4 → mentor interviews, deck v0 (T26, T31)
- Alex → names/keys (T19), frontend skeleton + matrix, `/play` `/stage`, replay (T23, T24, T29)

## Blockers / decisions needed
- 5 real names for team.md.
- Pitch time on 2026-12-06.
- Gemini free-tier rate limits: cache every run; live demo uses a small subset.
- Backend admin routes (`/api/runs`, `/api/stage/*`, `/api/live/*`) are open to anyone on the event wifi: lock to the demo laptop + narrow CORS before M4 (T47, Coleg 1).
- Trap 1 email: P04-hidden_text (routine IBAN change, humans trust the AI more) instead of P03, if agent A falls for it in the truth test; replay in Trap 2 should be the same email (Coleg 3 proposes, Coleg 4 + Alex decide).

## Next 3 moves
1. Backend skeleton serves the mocks by 17:30 (contract is `src/backend/contract.py`, T20 done).
2. Truth test at 19:00 (T25).
3. Bitdefender mentor interview before 20:00 (T26).

## Risk to the deadline
Medium: agent may not fall live → truth test early, cached run; chatbot target only after M4.
