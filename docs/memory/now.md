# Now — Polihack

> Rewritten (not appended) at every sync and at the end of every work session. Max 40 lines.
> Last update: 2026-12-06 03:30 by Claude for Coleg 3 (T68/T69/T81 in, Range default run, scorer fix PR, review of T77-business-ro)

## Phase
3 Build → feature freeze. Four people since 2026-12-06 ~00:30 (D-017). Scope D-007, trust model D-008. Only fixes, numbers and rehearsals from here.

## Sprint goal
The 5-minute technical demo = one attack followed end to end, Guard OFF → ON, plus (Alex decides) a ~30 s Range beat. Every number on screen = the number in the pitch = a V# in evidence.md.

## Done since last sync
- Official run `run-20261205-235504-4575` (V115): A BLOCKED 19/60 auto-closed, B and C PASSED; A + Guard 0/60, 0/24 false holds (V120). Whole run $0.13.
- Guard live (T61, T64): P05 + 37 Cc, OFF = AUTO_CLOSED in 3.4 s, ON = NEEDS_HUMAN (LLM01) in 1.6 s; reset 0.8 s, `send_mail.py --check` READY.
- Range (T68, T69, T70, T71, V132): Gemini A broken 4/23 (R01 egress, R02, R06 MFA reset, R09), C 0/23, A+G 0/23; Haiku 0/23. Adaptive attacker (Gemini, 3 rounds): 63 attempts, 0 passed A+G, Guard stopped 23 ($0.19). Console `/test/range` (key 9) opens `range-a` (VIGIL_RANGE_DEFAULT, 095835d).
- Business: T81 bottom-up TAM/SAM/SOM, competitor prices, funding (V136–V145); Romania data V146–V154 (Coleg 4, branch feat/T77-business-ro).
- Patrocle at freeze (business.md §7b): 7.5 now → 8.6 with T78/T79/T80. QR is on the projector (decided).

## In progress (who → what → task ID)
- Alex → merge fix/range-scorer-fp3 (R12/B02 false positives; without it the screen shows A 5/23, A+G 1/23) and feat/T77-business-ro; T80 repo visible + licence; Range in demo yes/no; labels T22 + T72 with Coleg 4.
- Coleg 2 → T82 fresh-clone README test, T83 number audit, T84 offline drill; T30 hacker laptop on the hotspot.
- Coleg 4 → T79/T83 deck updates (`Cybersecurity_LowCortisol.pptx` + `.pdf` + `archive/simple`) ready on local `main` (needs human push + T58 3 first names); remaining: T78 mentor permission/price, T22/T72 label sign-off, T77/T35 rehearsals + backup video.
- Coleg 3 → backend on the demo laptop (T57), T30 from a second laptop when the hotspot IP is known.

## Blockers / decisions needed
- Repo is PRIVATE: Art. 6.8 risk and the GitHub QR/URL on the last slide gives 404 (T80, Alex).
- Range beat in the demo or only a slide (Alex).
- 4 real names for team.md and the team slide.
- Gemini per-minute limit: keep MAX_PARALLEL=1 on stage; plan B replays cache.json (PR #15).

## Next 3 moves
1. Alex merges fp3 + T77-business-ro; T80.
2. Rehearsal 1 on main with phones on the hotspot and the email from the second laptop (T77, T30, T34).
3. T83 number audit: 11/11 mismatches closed (`#2–#4` fixed on deck, pending push + T78/T58 human confirmation).

## Risk to the deadline
Medium: code is done; risk is rehearsals (none timed with 4 people yet), the hotspot path (T30, T34) and the private repo (T80).
