# Team — Polihack

> Who does what and how we work together. Changes only through `decisions.md`.

## People and roles
Each person has one **heavy** role (most of their time) and one **light** role. Every area has exactly one owner who makes the final call.

| Person | Heavy role | Light role | Final call on | Strengths | Availability |
|---|---|---|---|---|---|
| Alex (lead, `AlexC0906`) | Product & Pitch: deck, demo script, rehearsals, integration | Growth & Social | Product & Pitch, Growth & Social | ? | arrives later on 2026-12-05 |
| Coleg 1 (name ?) | Build backend: `agents.py`, `runner.py`, `metrics.py`, API, `smtp_inbox.py`, `scheduler.py` | — | Tech lead | ? | full event |
| Coleg 2 (name ?) | Data + security: 40 cases, `walls.py`, trap email, `load_gen.py`, `human.py`; "hacker" in the demo | Research & Numbers: mentor interviews, verify sources in evidence.md | Research & Numbers, case labels | ? | full event |
| Coleg 3 (name ?) | Build frontend: `/dashboard` `/case` `/damage` `/report` `/play` `/stage` `/live` `/load` | Design & Brand | Design & Brand | ? | full event |

Standard areas to cover: **Product & Pitch** · **Tech lead** · **Build (frontend/backend/data)** · **Design & Brand** · **Research & Numbers** · **Growth & Social**.

## Rituals
- Syncs: every ~3 h during the build (at V+2:30 truth test, V+6, V+8, V+10 freeze), 10 min — done / doing / blocked / next
- Sprint length: hackathon — S1 = V+0 → V+6, S2 = V+6 → event (V+0 = start of VIGIL build, 2026-12-05)
- Chat: ? · Files: this repo · Tasks: `docs/memory/plan.md`
- Lead runs `sync` after every meeting and posts the summary.

## Working agreements
- A task without an owner, a due date and a "done when" does not exist.
- Blocked for more than 30 minutes (hackathon) → say it in the chat, tag the owner.
- Nothing public (posts, site, pitch claims) without the truth rule in `AGENTS.md` §3.
- Code: one task = one branch; owner of the area reviews.
- Case labels are written and checked by a human, never by an LLM. Ambiguous cases are left out of the score.
- `src/backend/schemas.py` is the contract: change it only after telling the other two builders.
- Pre-mortem rules (from "we lost — why?"):
  1. The agent doesn't fall for any wall → truth test at V+2:30 decides walls/model; plan B is the recorded run.
  2. Demo breaks live (wifi/API) → full run recorded before V+10; hotspot + `cloudflared` ready; laptop fallback for `/play`.
  3. Jury asks "did you test Microsoft's agent?" → everyone knows answer #4 by heart.
  4. Numbers we can't defend → nothing on a slide that is not "verified" in evidence.md.
  5. Scope creep → after V+10 no new features, only rehearsals.
