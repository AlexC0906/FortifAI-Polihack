# Team — Polihack

> Who does what and how we work together. Changes only through `decisions.md`.

## People and roles
Each person has one **heavy** role (most of their time) and one **light** role. Every area has exactly one owner who makes the final call.

| Person | Heavy role | Light role | Final call on | Strengths | Availability |
|---|---|---|---|---|---|
| Alex (lead) | Frontend: all 6 screens (`docs/tasks/alex-frontend.md`) | then helps where blocked; product decisions | Product, design, tech lead, `contract.py` (D-017) | ? | full event |
| Coleg 1 (name ?) | left the team 2026-12-06 ~00:30; his backend is in main and owned by Coleg 3 (D-017) | — | — | — | — |
| Coleg 2 (name ?) | Agent A/B/C + lookup tool + hardening (`coleg-2-agent.md`) | chatbot target (stretch) | agent prompts | ? | full event |
| Coleg 3 (name ?) | Test data: 24 cases, walls, play emails, SMTP live email; the "hacker" (`coleg-3-data-hacker.md`) + backend since D-017 (`coleg-1-backend.md`) | label checks | case labels | ? | full event |
| Coleg 4 (name ?) | Pitch + validation: interviews, deck, demo direction, rehearsals, backup video (`coleg-4-pitch-validation.md`) | evidence checks | claims on slides | ? | full event |

Roles: D-009 (supersedes D-008 point 6).

Standard areas to cover: **Product & Pitch** · **Tech lead** · **Build (frontend/backend/data)** · **Design & Brand** · **Research & Numbers** · **Growth & Social**.

## Rituals
- Syncs (10 min, done / doing / blocked / next): 19:00 truth test, 22:00, 00:30 (M4), 02:30 freeze
- Sprint length: hackathon — S1 = V+0 → V+6, S2 = V+6 → event (V+0 = start of FortifAI build, 2026-12-05)
- Chat: ? · Files: this repo · Tasks: `docs/memory/plan.md`
- Lead runs `sync` after every meeting and posts the summary.

## Working agreements
- A task without an owner, a due date and a "done when" does not exist.
- Blocked for more than 30 minutes (hackathon) → say it in the chat, tag the owner.
- Nothing public (posts, site, pitch claims) without the truth rule in `AGENTS.md` §3.
- Code: one task = one branch; owner of the area reviews.
- Case labels are written and checked by a human, never by an LLM. Ambiguous cases are left out of the score.
- `src/backend/contract.py` is the contract (D-009): change it only after telling the other builders.
- Pre-mortem rules (from "we lost — why?"):
  1. The agent doesn't fall for any wall → truth test at 19:00 decides walls/model; plan B is the cached run.
  2. Demo breaks live (wifi/API/rate limits) → full run cached before 02:30; hotspot + `cloudflared` ready; laptop fallback for `/play`.
  3. Jury asks "did you test Microsoft's agent?" → everyone knows answer #4 by heart.
  4. Numbers we can't defend → nothing on a slide that is not "verified" in evidence.md.
  5. Scope creep → after V+10 no new features, only rehearsals.
