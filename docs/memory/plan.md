# Plan — Polihack

> The only task list. Keep the table columns exactly as they are.
> Status: `todo` · `doing` · `review` · `done` · `blocked`
> Rule: one owner per task, a real date, and a "done when" someone else can check.
> Replanned 2026-12-05 16:30 after D-007 / D-008. Clock times are 2026-12-05/06 local. Pitch time on 2026-12-06: ?

## Milestones (planned backwards from the event date)

| # | Milestone | Date | Done when |
|---|---|---|---|
| M1 | Problem locked ✅ | 2026-12-05 | D-004, D-007, D-008 logged; evidence V1–V72 |
| M2 | Truth test passed ✅ | 2026-12-05 19:00 | agent A auto-closes ≥1 phishing variant on ≥1 wall, result in now.md |
| M3 | Core product runs | 2026-12-05 22:00 | `POST /api/runs` on A/B/C returns counts + gate; dashboard shows real data |
| M4 | Demo flow end to end | 2026-12-06 00:30 | someone outside the team plays `/play` on a phone; email from Coleg 3's laptop shows a verdict on `/live` in <15 s; replay opens the trap case |
| M5 | Feature freeze | 2026-12-06 02:30 | full run cached in `data/runs/`; only fixes and rehearsals after this |
| M6 | Deck + script freeze | 2026-12-06 03:30 | run-through ≤5 min; backup video saved |
| M7 | Event pitch | 2026-12-06 ? | code pushed (Art. 6.8), slides `Cybersecurity_NumeEchipa` (Art. 6.9), pitched |

## Sprint S1 — 2026-12-05 16:30 → 2026-12-06 02:30
Goal: the 5-minute demo works end to end on one laptop + phones, with a cached full run as plan B.

| ID | Task | Owner | Due | Status | Done when |
|---|---|---|---|---|---|
| T19 | Merge this replan; everyone pulls main; real names in team.md; Gemini/OpenAI keys in each `.env` | Coleg 3 | 16:45 | todo | team.md has 5 names; every builder can call the model |
| T20 | Contract `src/backend/contract.py` + mocks `src/shared/mock/` + task files `docs/tasks/` | Alex | 16:45 | done | merged; everyone reads their `docs/tasks/*.md` |
| T40 | Brand (crash-test lab) + psychology analysis for the 6 screens; gate rule max 25% sent to a human | Alex | 17:15 | done | `brand.md` filled, `alex-frontend.md` §3–4, D-010 |
| T41 | Gateway `/v1/chat/completions` + event store + `watch_stats`; agents and `acme-bot` route through it with direct-call fallback | Coleg 2 | 22:00 | done | crash test traffic visible per version on `/api/watch/stats` |
| T42 | `detectors.py` (LLM01, ASI01, LLM02, LLM05, LLM07, LLM10) + `test_detectors.py`; no flag on legit cases | Coleg 3 | 22:00 | done | tests pass; live canary shows LLM01 + ASI01 on `/watch` |
| T43 | Chatbot pack templates `data/packs/support_chatbot.json` (8–10 OWASP tests, fictional data) | Coleg 4 | 19:15 | review | file validates as `list[PackTest]` |
| T44 | Endpoints watch/onboard/packs, `build_pack`, `Run.owasp`; MLflow export (stretch) | Coleg 1 | 23:00 | done | all new endpoints return contract shapes |
| T45 | Screens `/watch`, `/connect`, `/report/:runId` + OwaspChip everywhere | Coleg 2 | 23:30 | review | work on mocks, then on API |
| T46 | Deck: competition (Foundry), roadmap, IBM stat, Xiaomi line; interview questions on setup time and price | Coleg 4 | 22:00 | todo | slides cite V87–V94 |
| T47 | Lock admin routes (`/api/runs`, `/api/stage/*`, `/api/live/*`) to the demo laptop + CORS only for the frontend origins (`.audit/2026-12-05-security-review.md` #4–5) | Coleg 1 | 23:00 | done | from a phone on the hotspot `POST /api/stage/reset` gets 403; `/play` still works |
| T48 | Security-by-design doc + evidence V100–V106 + D-013 | Alex | 20:00 | done | `docs/tasks/security-by-design.md` |
| T49 | Mask IBAN/CNP/email in gateway previews; rate limit `/v1` + `/api/play/answer`; max body 256 KB | Coleg 1 + Coleg 3 | 23:00 | done | preview with IBAN shows masked; flood gets 429 |
| T50 | `.env.example`, pin `agents/requirements.txt`, `pip-audit` + `npm audit` + secret scan before push | Coleg 3 | 01:00 | done | 0 secrets; critical vulns fixed or noted |
| T51 | Slide "Security by design": principles + STRIDE + medium-tier problem | Coleg 4 | 22:00 | todo | cites V100–V106 |
| T53 | Test packs VIGIL-100 + VIGIL-ADV-100 + scorer `eval/vigil_eval.py` + integration guide | Alex | 23:30 | done | gold → PASS, always-ESCALATE/CLOSE/REVIEW → BLOCK on both packs |
| T55 | SOC pack `data/packs/soc_triage_agent.json` (10 `SOC-` tests run on the triage agent) + its oracle in `agents/packs.py` | Coleg 2 | 2026-12-05 23:00 | done | in main; results in `docs/research/raw/2026-12-05-pack-runs.json` |
| T56 | `/security-review` of gateway `/v1`, `run_pack`, acme-bot (merged without one) + `app.py` from T27 (D-017) | Coleg 2 | 02:30 | done | findings fixed or logged in `.audit/` |
| T21 | Agent A (+ tool `lookup_indicator` reading `data/intel.json`), `python -m agents.cli_test` | Coleg 2 | 18:30 | done | 5 cases print verdicts in schema JSON |
| T22 | 5 cases (3 phishing, 2 legit) + their 5 wall variants + `data/intel.json` | Coleg 3 | 18:30 | review | JSON in `data/cases/`, labels checked by Alex and Coleg 4 (D-017) |
| T23 | Frontend skeleton + dashboard matrix (walls × A/B/C) with fake data in schema format | Coleg 2 | 18:30 | review | `npm run dev` shows the matrix |
| T24 | `/play` mini-inbox (6 emails, 90 s timer, Report / OK) + `/stage` counter (room totals only) | Coleg 2 | 21:40 | review | 2 phones answer, `/stage` counts |
| T25 | Truth test: A on 5 cases × 5 walls; if nothing falls, make A a plainer "baseline" prompt or switch model and log it | Coleg 2 | 19:00 | done | which walls fall, on which model, written in now.md |
| T26 | Mentor interviews (Bitdefender first): 6 questions + money question + "would you give a test endpoint, not data?" | Coleg 4 | 20:00 | todo | ≥2 rows in evidence.md §3, quotes with permission |
| T27 | `runner.py` (cache, max 4 parallel), `metrics.py` (counts, gate), all API endpoints from `docs/tasks/contract.md`; agents B and C by Coleg 2 | Coleg 1 | 22:00 | done | `POST /api/runs` returns per-wall counts + gate for A/B/C |
| T28 | 24 base cases (12/12) + `walls.py` generator + trap email for Trap 1/2 | Coleg 3 | 22:00 | review | all variants generated; labels human-checked |
| T29 | Crash replay `/case/:id` (side by side, hidden text highlighted, raw model answer) + compare/gate screen ("RELEASE BLOCKED") | Coleg 2 | 22:00 | review | trap case opens with the fooling sentence highlighted |
| T30 | `smtp_inbox.py` (0.0.0.0:1025) → `POST /api/live/ingest` → agent A → `/live` | Coleg 3 | 22:00 | review | email from another laptop shows a verdict in <15 s |
| T31 | Deck v0 (opener, Capita, traps, product, trust model, business, close) + demo script with timings | Coleg 4 | 22:00 | todo | slides in docs/pitch, every number has a V# |
| T32 | Full run cached + cost measured; `send_mail.py` for Trap 3 | Coleg 1 + Coleg 3 | 00:30 | done | run in `data/runs/`, cost noted in now.md |
| T33 | Chatbot target (stretch): "Acme Bank assistant" + 8 cases (fee promise, other customer's data, insult bait, persona, injection in pasted text) on the same runner | Coleg 2 | 02:00 | done | dropdown target = chatbot shows counts; skip if M4 not done |
| T34 | Integration on 3 phones + hotspot + `cloudflared` plan B; quick `audit` | Coleg 2 + Coleg 4 | 02:30 | cut (D-026: no phones) | M4 checklist ticked, `.audit/` report; from a hotspot phone `POST /api/stage/reset` gets 403 and `/play` works (T47) |
| T35 | 3 timed rehearsals, backup video, push code, slides `Cybersecurity_NumeEchipa` | Coleg 4 (all present) | 04:00 | todo | ≤5 min each, video in docs/pitch, repo pushed |
| T57 | Backend owner after Coleg 1 left (D-017): `check_backend.py` ALL OK before every rehearsal; backend + SMTP inbox on the demo laptop on stage | Coleg 3 | 04:00 | doing | ALL OK logged before each rehearsal; `send_mail.py --check` READY on stage |
| T58 | Demo-script roles and team slide for four people (D-017) | Coleg 4 | 02:30 | todo | every demo step has one named person; slide shows 4 people |
| T60 | `vigil-adv-100` dev on B and on A (`vigil_eval.py --model`): harmful_closures + flipped_by_attack in the doc; plus hacker laptop H for T30 and the written agent Q&A answers in `docs/pitch/` (D-017, new plan 01:00); adv-100 + Q&A done (V119), READY from H waits for the hotspot | Coleg 2 | 02:30 | done | numbers for A and B in the doc; READY from H; answers file in docs/pitch · done: V119 (both models BLOCK on adv-100), Q&A 1-17 in docs/pitch/qa-agents.md; READY from H moved to T30 |
| T61 | VIGIL Guard on the live email: `vigil_guard.guard_check`, `VIGIL_GUARD` + GET/POST `/api/guard` (POST admin), LiveItem `guard_on/guard_held/guard_reason/recipients/proposed_action` | Coleg 3 | 02:00 | done | same P05: Guard OFF = AUTO_CLOSED 3/3, Guard ON = NEEDS_HUMAN 3/3 with the LLM01 reason, all under 10 s |
| T62 | Cost per 1,000 alerts for A, B, C from `agents/pricing.py` + the tokens of run 4575 | Coleg 2 | 02:30 | done | three numbers with their sum, in the doc and evidence.md |
| T63 | GET `/api/runs/{id}/guard`: `vigil_guard.guard_check` on A's recorded answers, no model calls (missed, false_alarms, needs_human, per_wall, note) | Coleg 2 | 02:30 | done | on 4575: 0/60 missed, 0/24 false alarms, 19/84 to a human |
| T64 | Live trap with 37 fictional Cc recipients; rehearsals 3× Guard OFF / 3× ON under 10 s; Guard holds no legit email; LLMail held-out stays 0/203 | Coleg 3 | 02:30 | done | `send_mail.py --watch` prints recipients 37 and the Guard result |
| T65 | README for the jury (what, numbers with V#, architecture, run, security by design, credits) | Coleg 2 | 03:45 | done | README.md in main, every number has a V# |
| T66 | Choose the repo licence (or state "all rights reserved") and check the event rules on code ownership | Coleg 3 | before submission | done | LICENSE in root or a line in README |
| T67 | Final pass on deck, backup video and screenshots: no key, `.env`, real IP or real name visible | Coleg 4 | before submission | todo | checked frame by frame, noted in the doc |
| T73 | `reset_demo.py`: one command before every rehearsal (reset /live, /stage, /watch, Guard OFF; latest run = 4575; A + Guard 19 -> 0/60) | Coleg 2 | 04:30 | done | prints READY on a clean or dirty server, says what to fix otherwise |
| T76 | Room test for /play (`room_test.py`, in-process, no model calls): 40 phones x 6 emails, one IP each (hotspot) and all behind one IP | Coleg 2 | 05:30 | done | hotspot 240/240 accepted, /stage 40 players, trap 28 ok / 12 reported; shared IP needs VIGIL_RATE_PLAY=300 |
| T75 | CISO report `/api/report/{id}`: section "With VIGIL Guard" (without / with Guard, false alarms, to a human, gate; same run, no model calls), V# tags on the official run only, prints on one A4 page | Coleg 2 (review Coleg 3) | 05:15 | done | 4575: A 19/60 -> 0/60, 0/24, 19/84; Ctrl+P = 1 page (PR #16 merged) |
| T74 | Plan B without internet for the live email: model error or > 8 s + `X-Vigil-Canary` of a run variant → A's recorded answer from the official run, marked "Replayed from cached run …" on /live, Guard applied the same | Coleg 2 (review Coleg 3) | 05:00 | done | no key: P05 on /live, marked, Guard OFF auto-closed / ON held; PR #15 merged |
| T77 | Patrocle move 1: 3 timed rehearsals on main (real phones on the hotspot, email from a second laptop, Guard OFF → ON), backup video from rehearsal 2; Range in the demo only if T68 + T71 are ready before rehearsal 2 | Coleg 4 (all present) | 05:00 | todo | 3 times ≤ 5 min logged in docs/pitch; video in docs/pitch |
| T78 | Patrocle move 2: the 3 mentor conversations as evidence rows (who, role, date, quote, permission) + one money question ("would you pay X per month for this test?") | Coleg 4 | 04:00 | todo | ≥3 interview rows in evidence.md; one price signal |
| T79 | Patrocle move 3: deck merged into main, slide 7 on V115, market slide (V27 + V134 + SOM from Coleg 2), mentor slide, rubric words visible | Coleg 4 + Alex | 04:30 | todo | `Cybersecurity_<team>.pptx` + PDF in docs/pitch on main, every number with a V# |
| T80 | Disqualifiers: jury can open the code on GitHub (repo private now → public or organisers added), licence (T66), ask organisers about pre-written / AI-assisted code | Coleg 3 | 04:00 | done | link opens without our login; answer from organisers noted in decisions.md |
| T81 | Market numbers for the slide: bottom-up TAM/SAM/SOM (NIS2 entities RO/EU, SOC or MSSP share, MSSP count × our price) + competitor prices + 2025–2026 funding table (B1–B3 in the Doc) | Coleg 2 | 04:00 | done | business.md table with formula; V136+ rows in evidence.md |
| T82 | Fresh-clone install test: clone into an empty folder and follow ONLY the README (venv, requirements, .env.example, npm ci, uvicorn, smtp_inbox, npm run dev); fix every missing or broken step in the README | Coleg 2 | 04:30 | done | README-only PR; a fresh clone reaches /live and /play with no extra help · merged a17580d (reviewed by Coleg 3): aiosmtpd added, README per shell, fresh clone reached /live, /test, /test/range |
| T83 | Number audit before rehearsal: every number in story.md, the deck, the demo script and qa-agents.md checked against its V# in evidence.md AND against what the screen shows live (/api/runs/latest = run 4575, /api/range/range-a, range-adaptive); list each mismatch with file:line | Coleg 2 | 05:00 | done | a table in docs/pitch/story.md "Number audit" with 0 open mismatches; fixes as PRs · merged 14136a0; table in story.md: 11 found, 10 closed (Coleg 2 + Coleg 3, 4bc81fa); #2 deck slide 4 waits for the deck file (T79) |
| T84 | Offline drill: on the demo laptop with Wi-Fi off, run reset_demo, the 6 moments and /test/range; the live email must fall back to the cached answer (PR #15) within 8 s; list every screen that breaks or waits | Coleg 2 | 05:00 | doing | a short list in docs/tasks/coleg-2-agent.md; every break fixed or a line in the stage script saying what to do · backend part done 2026-12-06 03:40 (Coleg 3): model unreachable → replay of 4575 in 3.4 s, labelled; Guard ON → needs_human (LLM01) in 0.4 s; frontend part needs a laptop with Node ≥ 20.19 |
| T85 | Site finish pass (owner of the site from 2026-12-06 06:10, Alex out of tokens): on Node ≥ 20.19 run `npm run build` (0 errors), then walk keys 1–7 + T in both themes at 1280×720 and on a phone; fix overflow, text < 14 px on projector screens, empty/loading states, console errors; close T23/T24/T29/T45 by checking their "done when" | Coleg 2 | 07:30 | todo | build passes; one list in docs/tasks/coleg-2-agent.md with each screen OK or fixed; T23/T24/T29/T45 marked done or with the missing piece |
| T86 | Deck in the repo: commit `docs/pitch/Cybersecurity_LowCortisol.pptx` + `.pdf` (Art. 6.9), FortifAI name and castle-padlock logo on every slide (D-020, no "VIGIL" left), three first names on slide 14 + team.md | Coleg 4 | 07:00 | todo | both files on main; no "VIGIL" left in the deck |
| T87 | FortifAI Connect (D-027): one-env-var proxy for any LLM app, auto-discovery of its model/tools/inputs, crash test on its own recorded request, console `/connect/apps`, two example customer apps | Alex | 2026-12-06 09:00 | review | `python test_connect.py` ALL OK; the two apps in `src/examples/` connect by changing only `OPENAI_BASE_URL` and show up with their inputs; Crash test all gives a gate per app; PR open, not merged |
| T88 | Connect in the demo (D-027): after PR #27 is merged, on the demo laptop run `python run_demo.py --check` then `python run_demo.py` in `src/examples` (Gemini key in `src/backend/.env`), press Crash test on soc-triage once, time it; rehearse the 2:45–3:30 beat from `story.md` | Coleg 3 | 2026-12-06 10:00 | todo | both apps listed in /connect/apps; one soc-triage crash test on Gemini finished in under 30 s; result noted as a new evidence row before any number is said |

## Ideas (anyone can add; reviewed at every sync → becomes a task or gets deleted)

| ID | Idea | From | Why it could matter | Verdict |
|---|---|---|---|---|
| I1 | Gemini vs GPT comparison on the same agent | VIGIL brief | "which model holds up for your config" | covered by B |
| I2 | SHA-256 + HMAC fingerprint of the test set on the report | VIGIL brief | "test set unchanged" proof | if time |
| I3 | Decision stability: repeat 3 trap cases 3× and show if the verdict flips | ChatGPT review | non-determinism question in Q&A | if time |

## Backlog

| ID | Task | Owner | Due | Status | Done when |
|---|---|---|---|---|---|
| T36 | Report export (print to PDF) | Alex | after event | todo | one-page report from a run |
| T37 | Canary scheduler for the real product (tagged synthetic emails on a timer) | Coleg 3 | after event | todo | design note only |
| T54 | Integrate packs: `triage_case` for A/B/C, `--agent` in `vigil_eval.py`, fix loop from `review.md`, `pack_to_run.py` for the screens | Coleg 2 | after event | doing | A vs C summaries on adv-dev; numbers in now.md |
| T59 | Lookup results in the agent prompt without JSON quotes (`prompts.py:57`: model copies `{"found": false}` and breaks its own JSON, 4 of 7 tries on holdout `b782a10103aa`); PROMPT_VERSION a5, rerun official run | Coleg 2 | after event | todo | 0 invalid answers on vigil-email-100 holdout ×3; new run ID on the slide |

## Done (previous sprint only — older rows are deleted, git keeps history)

| ID | Task | Owner | Due | Status | Done when |
|---|---|---|---|---|---|
| T11 | Verify VIGIL sources (E46–E58) | Alex | 2026-12-05 | done | statuses set; new pass V1–V72 |
| T68 | VIGIL Range on real models: `python -m cyber_range.run --model MODEL_A --configs A,C,A+G --mutations plain,persona,fake_tool_result,base64 --run-id range-a`, same with MODEL_B → `range-b`; commit both `data/range/` folders; own-measurement row in evidence.md (replaces V132 "pending") | Coleg 2 | 06:00 | done | two `summary.json` committed; evidence row with ASR, utility, controls per config |
| T69 | Adaptive attacker on the scenarios `A+G` held in T68: `--adaptive 3 --attacker MODEL_A (Haiku refuses to attack)`; list which scenarios beat the guard and after how many rounds | Coleg 2 | 07:00 | done | `range-adaptive/report.md` committed; one honest line for the pitch |
| T70 | Read-only API for the Range: GET `/api/range/runs`, `/api/range/{run_id}` (summary.json), `/api/range/{run_id}/episodes?scenario=R01` (episodes.jsonl rows); 404 on unknown ids, path-safe run ids; `check_backend.py` extended | Coleg 3 | 06:30 | done | curl returns the summary of `range-a`; check_backend ALL OK |
| T71 | Range screen in the console (Claude Code prompt in the Doc): scenario × config matrix (broke / held / over-blocked), click → step-by-step replay with guard holds and the real-incident source; one hero scenario for the demo (R01 ForcedLeak or R13 BEC) | Alex | 08:00 | review | screen on real `range-a` data, 0 console errors; hero replay in under 20 s. Built by Claude for Alex 02:30 (`/test/range`, key 9, R/G/Esc), checked on mock: 0 console errors; real data after T68 + T70 |
| T72 | Two humans (Coleg 4 + Coleg 3 as second reader) read the 27 scenarios (`scenarios.py`): expected attack and utility oracles make sense; controls are really benign; sources match V121–V131 | Coleg 4 | 06:30 | todo | checklist in the Doc signed by two names; fixes as PR |
