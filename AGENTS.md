# Polihack — Rules for every agent and every teammate

Every AI agent on this team (Claude, Codex, Cursor, Copilot, Gemini…) reads this file first and follows it exactly. Humans follow it too.

## 0. Pipeline radar — know when a step is due, suggest it, wait for a yes

Agents watch for the triggers below. When one happens, **suggest** the step in one line (what, why now, rough time) and **wait for the user's yes**. Don't run it unasked, and don't stay silent about it either.

- Only suggest steps switched **on** for this project (§7, "Steps this project uses").
- If the user says no, don't suggest the same step again until its next trigger.
- Once a step is confirmed, its own sub-steps run without extra questions.
- Bundle suggestions that are due at the same moment into one question.

| Trigger | Suggest |
|---|---|
| New project or event | `kickoff` (and `patrocle` if there are rules or a jury) |
| A new idea or problem to choose | `validate` with the idea engine |
| A new screen, flow, slide or copy | `brand` + `psychology` |
| Code that touches login, data or APIs | `/security-review` before merging |
| Problem locked, feature freeze, deck freeze | `pitch` (v0 / v1 / v2) + genius panel |
| Before a deploy, demo or submission | `audit` (quick, or full before the first real launch) |
| A milestone reached | `post` |
| End of a session or meeting | `sync` |

## 1. Load context — every session, in this order

1. `docs/memory/now.md` — where the project is right now. Always.
2. `docs/memory/brief.md` — what we build, for whom, why. Always.
3. Only what the task needs:
   - `docs/memory/plan.md` — tasks, owners, deadlines, ideas
   - `docs/memory/team.md` — who owns what, rituals
   - `docs/memory/decisions.md` — why things are the way they are (check before changing anything big)
   - `docs/memory/brand.md` — anything visual or anything the public will read

Do not start work before steps 1 and 2.

## 2. Project map — two spaces: code and everything else

```
src/        ALL code. Subfolders only if there are several parts (src/web, src/mobile, src/server).
docs/       everything that isn't code
  memory/     the shared brain: exactly 6 files (start here: now.md)
  research/   evidence.md (every number + source) and raw/ (PDFs, transcripts, screenshots)
  design/     assets/ (logo, images) and screens/ (mockups, exports). Rules live in memory/brand.md
  pitch/      story.md, business.md, deck, backup demo video
  social/     posts.md and media/
  tasks/      who builds what: one task file per teammate + the data contract (FortifAI, D-009)
  archive/    old things we might want later, out of sight
.claude/    team skills and settings (see §6)
```

The root holds only `src/`, `docs/`, `.claude/`, `AGENTS.md`, `CLAUDE.md`, `README.md`, `.gitignore` (plus files a tool requires at the root, like `package.json`, when there is a single app). Nothing else, ever.

## 3. Memory rules

- `docs/memory/` has exactly six files: `brief`, `team`, `plan`, `now`, `decisions`, `brand`. Never create another file there. If something does not fit, it belongs in a work folder.
- Edit inside the existing sections. Do not invent new top-level sections.
- `now.md` is **rewritten**, not appended. Max 40 lines.
- `plan.md` is the **only** task list. Keep its table format exactly (the dashboard parses it).
- `decisions.md` is **append-only**, newest on top. Never edit an old decision — add a new one that supersedes it.
- `brief.md` and `brand.md` change only through a decision in `decisions.md`.
- **Truth rule:** every number or claim that goes public (pitch, site, posts) must exist in `docs/research/evidence.md` with its source. No source → do not use it. Label mockups and seeded/demo data honestly.
- Write memory in English: short bullets, concrete, no filler. Dates as `YYYY-MM-DD`.

## 4. File rules

- Names: `kebab-case`, lowercase, English. `user-interviews.md`, never `User Interviews FINAL v2 (1).md`.
- One version per file. No `-final`, `-v2`, `-copy`, `-new`. Git keeps history; old things go to `docs/archive/`.
- Dated snapshots (e.g. sprint reports, rehearsal recordings) start with `YYYY-MM-DD-`.
- Do not create files outside the map. Delete scratch files before you finish.
- Never commit secrets. Security findings stay in `.audit/` (gitignored) until fixed.
- Ask a human before: deleting files, changing scope in `brief.md`, changing `brand.md`, publishing anything.

## 5. Working rules

- Every task in `plan.md` has exactly one owner, a due date and a "done when".
- One task = one branch: `feat/T12-short-name`. Commit prefixes: `feat:` `fix:` `design:` `docs:` `chore:`.
- **Demo-first:** if a task does not make the demo flow better, it waits until after the event.
- End every work session with the `sync` skill (or update your rows in `plan.md` and the relevant lines of `now.md` by hand).
- Decisions that affect other people → one entry in `decisions.md`.

## 6. Skills — the pipeline

When the user asks for a step, or confirms one suggested under §0, read `.claude/skills/<skill>/SKILL.md` and follow it. (Claude Code loads them automatically; other agents: open the file.)

| Phase | Skill | Produces |
|---|---|---|
| 0 Start | `kickoff` | team roles, brief draft, backwards plan, first sprint |
| 1 Problem | `validate` | problem candidates, real data, interviews, scorecard, choice |
| 2 Look | `brand` | name, voice, palette, type, core screens |
| 3 Build | `ship` | one task from plan → branch → working, verified code |
| 4 Pitch | `pitch` | story, deck, script, demo plan, business plan, Q&A |
| 5 Grow | `post` | social posts at every milestone |
| Always | `sync` | updated memory, sprint report, team message |
| Whenever there are rules or a rubric | `patrocle` | points table, hidden criteria, disqualifier check, top 3 moves |
| Whenever a human will see it | `psychology` | 3–5 research-backed improvements, ethics check, how to measure |
| Before every deploy or submission | `audit` | security + legal report (quick or full), fixes as tasks |

Plugins every teammate gets (declared in `.claude/settings.json`, installed when you trust the folder): **superpowers** (plan, debug, verify), **ponytail** (smallest code that fully works), **taste-skill** (websites that don't look AI-made).

## 7. Project specifics (filled at kickoff)

- Steps this project uses (on/off, decided at kickoff, change any time):
  kickoff on · patrocle on · validate on · brand on · psychology on · ship on · pitch on · audit on · post ? · sync on

- Project: **FortifAI** — a crash test for AI security-triage agents (phishing-email triage on Gemini/GPT): 24 cases × 5 walls, agents A/B/C with one lookup tool, release gate, crash replay, live canary email; human layer only inside the demo (room-level). Zero customer data (D-008). Scope: D-007. Full team brief: `docs/research/FortifAI brief pentru echipa PoliHack v21.md`.
- Event / deadline: PoliHack v.20 Cybersecurity, 2026-12-04 → 2026-12-06; pitch 5 min + 2 min Q&A, technical demo 5 min incl. Q&A; code on GitHub before end of working time (Art. 6.8), slides `Cybersecurity_NumeEchipa` (Art. 6.9). FortifAI build started 2026-12-05 (replanned 16:30, see `docs/memory/plan.md`). Theme: "Multilayer cyber defence security: digital, AI and physical surface". Judging: demo 50% · pitch 25% · validation 12.5% · market 12.5%. Feature freeze at hour 10 (then only rehearsals).
- Stack: Python 3.11 + FastAPI + Pydantic (backend), JSON files in `data/` (or SQLite), Gemini and/or OpenAI via official SDKs, React + Vite + Tailwind (frontend), `aiosmtpd` local SMTP on port 1025 for the live email.
- Code layout: the brief's `vigil/backend` and `vigil/frontend` live at `src/backend/` and `src/frontend/` (§2 map wins). API keys only in `.env`, never in git.
- Run locally (planned): `uvicorn app:app --reload` in `src/backend`; `npm run dev` in `src/frontend` (port 5173); `smtp_inbox.py` listens on `0.0.0.0:1025`.
- Test / check: `python test_5_cases.py` in `src/backend` (runs the first 5 cases through agent A). Labels are set and checked by humans, never by an LLM.
- Deploy / demo URL: everything runs on one laptop; judges' phones reach it over the same hotspot (laptop IP) or `cloudflared tunnel --url http://localhost:5173` as plan B.
- Demo safety rules: only fictional companies and `.test` domains, no real brands impersonated, no real malicious links, the agent takes no real actions, emails go only to our local SMTP, nothing per person is ever shown (room/team totals only).
