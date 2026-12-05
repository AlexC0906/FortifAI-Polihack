# Team — Polihack

> Who does what and how we work together. Changes only through `decisions.md`.

## People and roles
Each person has one **heavy** role (most of their time) and one **light** role. Every area has exactly one owner who makes the final call.

| Person | Heavy role | Light role | Final call on | Strengths | Availability |
|---|---|---|---|---|---|
| Alex (lead) | Product & Pitch: deck, demo script, integration test, rehearsals | Research & Numbers: mentor interviews, evidence.md | Product & Pitch, claims on slides | ? | full event |
| P1 (name ?) | Backend + agents: `schemas.py`, agents A/B/C + `lookup_indicator`, `runner.py` (cache), `metrics.py` + gate, API | — | Tech lead | ? | full event |
| P2 (name ?) | Data + attacks: 24 cases, `walls.py`, intel fixtures, trap emails, `send_mail.py`; the "hacker" on stage | case labels (human-checked) | case labels | ? | full event |
| P3 (name ?) | Frontend product: dashboard matrix, crash replay, compare + gate | Design & Brand | Design & Brand | ? | full event |
| P4 (name ?) | Demo channels: `/play` + `/stage` (Trap 1), `smtp_inbox.py` + `/live` (Trap 3); after M4 the chatbot target | backup video, phones/hotspot | demo logistics | ? | full event |

Roles: D-008 (supersedes D-005).

Standard areas to cover: **Product & Pitch** · **Tech lead** · **Build (frontend/backend/data)** · **Design & Brand** · **Research & Numbers** · **Growth & Social**.

## Rituals
- Syncs (10 min, done / doing / blocked / next): 19:00 truth test, 22:00, 00:30 (M4), 02:30 freeze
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
  1. The agent doesn't fall for any wall → truth test at 19:00 decides walls/model; plan B is the cached run.
  2. Demo breaks live (wifi/API/rate limits) → full run cached before 02:30; hotspot + `cloudflared` ready; laptop fallback for `/play`.
  3. Jury asks "did you test Microsoft's agent?" → everyone knows answer #4 by heart.
  4. Numbers we can't defend → nothing on a slide that is not "verified" in evidence.md.
  5. Scope creep → after V+10 no new features, only rehearsals.
