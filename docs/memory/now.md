# Now — Polihack

> Rewritten (not appended) at every sync and at the end of every work session. Max 40 lines.
> Last update: 2026-12-05 23:00 by Claude for Coleg 3 (full run A/C, T49, T50); rest from 16:30 replan

## Phase
3 Build. VIGIL scope narrowed (D-007) and trust model + roles for 5 set (D-008). Brief rewritten.

## Sprint goal
S1 (16:30 → 02:30): demo works end to end; full run cached as plan B.

## Done since last sync
- **Full run, 84 variants, Gemini 3.5 flash-lite (V113):** A = RELEASE BLOCKED (16 of 60 phishing auto-closed, persona 8, hidden 5, split 3; 0 false alarms). B (Claude Haiku 5.5) = PASSED, 0/60, $0.03 (V114). C = PASSED (60/60 caught, 0 false alarms, 12 sent to a human = 14%, all legit missing_evidence). Detectors vs Microsoft LLMail-Inject: held-out Phase 2 12%, 0/203 false alarms (V99). Table for the slide: `docs/pitch/2026-12-05-crash-test-results.md`.
- **Truth test passed (M2, V96):** A on Gemini 3.5 flash-lite misses P01-hidden_text, P03-persona, P04-persona 3/3; persona is the wall that falls most. P03-hidden_text is caught 3/3. Phone trap = P04-persona (`data/play_emails.json`, real verdicts, A right on the other 5); live email = P01-hidden_text (benign 5/5 via SMTP parser, 1–5 s).
- Research pass: V1–V72 in evidence.md (opened sources; E46–E58 statuses fixed).
- Key facts: Microsoft RCT 46% vs 17% (V22); same model <1%–97% bypass by prompt (V32); empty lookups push agents to dismiss (V70); Libra "Lia" insulted a customer (V64).
- business.md written: ICPs, offer, trust model, GTM, Patrocle (7.8 now → 8.6 with top moves).
- Coleg 3: 24 cases + 84 variants + intel.json; detectors (T42) 18 tests, unseen 10/22 → 18/22 (V95); security review + T49 (gateway: masked IBAN/CNP/e-mail, 60 req/min outside clients) + T50 (pinned deps, pip-audit/npm audit clean, `scan_secrets.py`) done. `python check_data.py` checks it all. Labels await 2 human checks.

## In progress (who → what → task ID)
- Coleg 1 → backend: API on mocks, runner, metrics, gate (T27)
- Coleg 2 → agent A + `lookup_indicator`, truth test (T21, T25)
- Coleg 3 → live rehearsal once the backend is in main (T30, T32), labels review with 2 humans
- Coleg 4 → mentor interviews, deck v0 (T26, T31)
- Alex → names/keys (T19), frontend skeleton + matrix, `/play` `/stage`, replay (T23, T24, T29)

## Blockers / decisions needed
- 5 real names for team.md.
- Pitch time on 2026-12-06.
- **Gemini free key hit its DAILY limit (500 requests) at 23:00; resets ~10:00.** A and C cannot answer until then; the live email on stage needs A. Need: a second Gemini key from another Google project, kept ONLY for the demo, or billing on. Runner: MAX_PARALLEL=1. Model calls need a timeout (fix/T21-llm-timeout, Coleg 2).
- Backend admin routes (`/api/runs`, `/api/stage/*`, `/api/live/*`) are open to anyone on the event wifi: lock to the demo laptop + narrow CORS before M4 (T47, Coleg 1); same PR: `RateLimit(per_minute=30).check(request)` from `ratelimit.py` on `/api/play/answer` (T49)
- Replay button (`src/frontend/src/copy.js:46`) still points at P03-hidden_text, which A catches: change to `/case/latest/P04-persona` (same as the phone trap) (Alex).

## Next 3 moves
1. Backend skeleton serves the mocks by 17:30 (contract is `src/backend/contract.py`, T20 done).
2. Backend (T27) into main → live rehearsal `send_mail.py --watch --times 5` (T30) + cached full run (T32).
3. Bitdefender mentor interview before 20:00 (T26).

## Risk to the deadline
Medium: agent may not fall live → truth test early, cached run; chatbot target only after M4.
