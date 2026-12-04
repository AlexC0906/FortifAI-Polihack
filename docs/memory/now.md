# Now — Polihack

> Rewritten (not appended) at every sync and at the end of every work session. Max 40 lines.
> Last update: 2026-12-04 by Alex

## Phase
1 Problem → locked. Idea: **AEGIS (capability gateway between AI agents and doors) + TRAPDOOR** (D-003). Team brief: `docs/pitch/idea.md`.

## Sprint goal
First 3 hours: prove the demo loop works (unprotected agent falls for the poisoned email / paper sheet in ≥8/10 tries; camera reads QR and text; every tool call can be intercepted with its provenance).

## Done since last sync
- Research + evidence (`docs/research/evidence.md`); ideas debated (`docs/pitch/ideas-debate.md`).
- Team brief agreed and adopted as `docs/pitch/idea.md`; D-003 supersedes D-002.

## In progress (who → what → task ID)
- Alex → technical + demo critical loop, benchmark (30 attacks × 3 configs)
- Coleg 2 → validation: Hospitable / Verkada / Brivo / Genetec checks + Mom Test interviews (Honeywell, CSI, Emerson mentors)
- Coleg 3 → 30-attack set, red team AEGIS, "known limits" list
- Coleg 4 → TAM/SAM/SOM, per-door price anchor, competition, legal (GDPR, AI Act Art. 14, NIS2), pitch sketch script

## Blockers / decisions needed
- Settle D-003 open points: visitor-facing capability ceiling; TRAPDOOR trigger rule; presence-bypass answers.
- Confirm rubric wording: "demo 50%" vs "technical 50%".
- Python 3.11+ not installed on Alex's laptop.
- Replace "Coleg 2/3/4" with names in `team.md`.

## Next 3 moves
1. Critical loop test (H+0 → H+3).
2. Fill `team.md` with names and roles; tasks in `plan.md`.
3. Verify every number in the brief before it reaches a slide (Gartner 25% and AgentDojo % first).

## Risk to the deadline
Medium: many moving parts. Build order is fixed (email → TRAPDOOR → QR at camera → timeline); everything else is a stretch.
