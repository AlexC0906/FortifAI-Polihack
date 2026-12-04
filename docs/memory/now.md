# Now — Polihack

> Rewritten (not appended) at every sync and at the end of every work session. Max 40 lines.
> Last update: 2026-12-04 by Alex (with Claude)

## Phase
1 Problem → locked. Idea chosen: **AEGIS v3** (D-002). Moving to build.

## Sprint goal
By H+4: prove the unprotected front-desk agent falls for a printed injection held up to the webcam (critical test). By H+12: every layer works on its own.

## Done since last sync
- Repo linked; startup kit pulled.
- Research: 5 parallel researchers + devil's advocate → `docs/research/evidence.md` (29 sourced numbers, scorecard).
- Judging criteria noted: 50% technical · 25% pitch · 12.5% validation · 12.5% market.
- Ideas debated (`docs/pitch/ideas-debate.md`); AEGIS chosen (`docs/pitch/idea.md`).

## In progress (who → what → task ID)
- ? → roles not assigned yet (see roles table in `docs/pitch/idea.md`)

## Blockers / decisions needed
- Assign the 4 roles (Perception · AI Security · Platform · Frontend+Validation+Pitch).
- Python 3.11+ is not installed on Alex's laptop.
- Pick the VLM (API vs local Ollama) — decided by the H+4 test.

## Next 3 moves
1. Assign roles and fill `team.md`; create the first sprint tasks in `plan.md`.
2. H+2→H+4: critical test (printed injection vs unprotected agent).
3. Fix the event schema and interfaces between components; start on-site validation interviews.

## Risk to the deadline
Medium. Main risk: the unprotected agent refuses the attack (fallback: AI Agent Firewall, D-002).
