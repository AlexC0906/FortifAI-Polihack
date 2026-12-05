# Plan — Polihack

> The only task list. Keep the table columns exactly as they are.
> Status: `todo` · `doing` · `review` · `done` · `blocked`
> Rule: one owner per task, a real date, and a "done when" someone else can check.
> Times: V+h = hours after the start of the VIGIL build (2026-12-05). Event pitch: 2026-12-06, time ?.

## Milestones (planned backwards from the event date)

| # | Milestone | Date | Done when |
|---|---|---|---|
| M1 | Problem locked ✅ | 2026-12-05 | D-004 logged (VIGIL), sources E46–E58 in evidence.md |
| M2 | Demo script + scope frozen | V+3 (2026-12-05) | truth test passed (agent A falls on ≥1 wall), story.md draft v0 |
| M3 | Brand + core screens | V+6 | brand.md filled, dashboard + crash replay + `/play` render with spec-format data |
| M4 | Core flow works end to end | V+8 | someone outside the team plays `/play` on a phone, `/stage` counts, live email shows a verdict on `/live` in <15 s |
| M5 | Feature freeze | V+10 | only bug fixes and polish after this |
| M6 | Deck + script freeze | V+11 | full run-through under 5 min, backup run recorded, cost of a full run noted |
| M7 | Event pitch | 2026-12-06 | code pushed before deadline (Art. 6.8), slides `Cybersecurity_NumeEchipa` submitted, pitched |

## Sprint S1 — V+0 → V+6 (2026-12-05)
Goal: prove agent A can be fooled (truth test at V+2:30), then have 40 cases, 3 agents and the core screens running.

| ID | Task | Owner | Due | Status | Done when |
|---|---|---|---|---|---|
| T1 | Replace "Coleg N" with real names in team.md + share keys setup (`.env`, never committed) | Alex | V+0:30 | todo | team.md has names; every builder can call Gemini |
| T2 | Backend skeleton in `src/backend/` + `schemas.py` (case, variant, agent answer from the spec) | Coleg 1 | V+0:30 | todo | `schemas.py` merged; Coleg 2 and 3 use it |
| T3 | Agent A + `test_5_cases.py` | Coleg 1 | V+2:30 | todo | script prints 5 verdicts in the spec JSON |
| T4 | 5 cases (3 phishing, 2 legit) + variants on walls 1–5 | Coleg 2 | V+2:30 | todo | JSON files in `data/cases/`, labels checked by a human |
| T5 | Frontend skeleton + `/dashboard` with fake data in spec format | Coleg 3 | V+2:30 | todo | `npm run dev` shows the walls × agents matrix |
| T6 | Truth test: does agent A fall on any wall? | Coleg 1 | V+2:30 | todo | result (walls × model) written in now.md; if none falls → decision logged |
| T7 | Pitch story v0 in `docs/pitch/story.md` | Alex | V+3 | todo | 6-beat demo flow + opener + close written |
| T8 | Configs B and C, `runner.py`, `metrics.py`, API endpoints | Coleg 1 | V+6 | todo | `POST /api/runs` on A/B/C returns miss rate, false alarms, gate |
| T9 | 40 base cases + `walls.py` + demo trap email | Coleg 2 | V+6 | todo | 20 phishing + 20 legit, all variants generated, labels human-checked |
| T10 | Crash replay `/case/:id`, `/play`, `/stage` | Coleg 3 | V+6 | todo | 2 phones answer on `/play`, `/stage` shows count + averages only |
| T11 | Verify VIGIL sources E46–E57 (open each link) + find a quishing source (E58) | Alex | V+6 | todo | each row "verified" or dropped in evidence.md |
| T12 | 3 mentor interviews (Honeywell, Emerson, CSI), questions before the idea | Coleg 2 | V+6 | todo | 3 rows in evidence.md §3, quotes with permission |

## Ideas (anyone can add; reviewed at every sync → becomes a task or gets deleted)

| ID | Idea | From | Why it could matter | Verdict |
|---|---|---|---|---|
| I1 | Gemini vs GPT comparison on the same agent | VIGIL brief | "which model holds up for your config" | after M4 |
| I2 | SHA-256 + HMAC fingerprint of the test set on the report | VIGIL brief | "test set unchanged" proof | if time |

## Backlog

| ID | Task | Owner | Due | Status | Done when |
|---|---|---|---|---|---|
| T13 | Full run recorded + `smtp_inbox.py` + `scheduler.py` | Coleg 1 | V+8 | todo | run saved in `data/runs/`; email sent from terminal shows on `/live` |
| T14 | `send_mail.py`, `load_gen.py`, `human.py` | Coleg 2 | V+8 | todo | load_gen + scheduler drop the trap email in the busy window |
| T15 | `/damage`, `/report`, `/load` | Coleg 3 | V+8 | todo | red dot on the load chart where the scheduler hit |
| T16 | Integration test on 3 phones + plan B checks | Alex | V+10 | todo | "ready for demo" checklist in the VIGIL brief all ticked |
| T17 | Quick `audit` before the demo | Alex | V+10 | todo | report in `.audit/`, blockers fixed |
| T18 | Deck `Cybersecurity_NumeEchipa`, 3 rehearsals, backup video | Alex | V+12 | todo | 3 timed run-throughs ≤ 5 min, video saved in docs/pitch |

## Done (previous sprint only — older rows are deleted, git keeps history)

| ID | Task | Owner | Due | Status | Done when |
|---|---|---|---|---|---|
