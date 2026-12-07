# Decisions — Polihack

> Append-only. Newest on top. Never edit an old decision: write a new one and mark the old as `superseded by D-00X`.
> Log anything someone could later ask "why did we do it like this?" about.

<!-- Copy this block for each new decision:

### D-00X · YYYY-MM-DD · Short title
- Decision:
- Why:
- Alternatives we rejected:
- Owner:
- Status: active

-->

### D-030 · 2026-12-06 · Closing page: contact is only "Vezi codul"; fonts served locally; wording checked
- Decision: the GitHub-issue button and the team cards are removed; the contact block keeps the ask (staging endpoint + 30 min with an analyst) and one "Vezi codul" button. Fonts (Archivo, IBM Plex Mono, OFL) are served from `src/contact/fonts/`, so the page makes no third-party requests. Wording re-checked against V115, V120, V132, V146, V148 and `contract.py` (max 1 attack closed alone), with the adaptive-attacker limit added to "Ce nu pretindem".
- Why: user feedback 2026-12-06: the team cards said nothing useful; the page must leave nothing for the jury to pick at.
- Owner: Alex
- Status: active. Supersedes the contact-block part of D-029.

### D-029 · 2026-12-06 · Closing page on Vercel, rewritten as a one-page summary
- Decision: `src/contact/index.html` is served by Vercel (https://fortifai-contact.vercel.app, project `fortifai-contact` in team LowCortisol, root `src/contact`, every push to `main` redeploys). New QR: `docs/design/assets/fortifai-contact-qr.png` / `.svg`. The page is now a phone-first summary in Romanian: the hidden-instruction email, RO 2025 numbers (V146, V148), the 60-cell crash grid with three switches (A 19/60, fix 1 C 0/60, fix 2 check 0/60 with the 19 held for a human; V115, V120), the Range (4/23 → 0/23, adaptive 0/63; V132), Test · Gate · Watch, "Ce nu pretindem", and a contact block (GitHub issue + team cards; names go in the `TEAM` array). Wording follows D-024 (FortifAI recommends, no live Guard).
- Why: the user wants a QR the jury and public can scan to a page that is pleasant to read and ends with a way to contact us (2026-12-06).
- Owner: Alex
- Status: active. Supersedes the GitHub Pages hosting in README; the old `gh-pages` copy is no longer the QR target.

### D-028 · 2026-12-06 · Seeds: the same emails again, and the saved result again
- Decision: every Start attack batch gets a seed (or takes one typed in); the same seed always produces byte-identical emails (attack_variety.py), and the batch keeps its emails and the agent's answers (data/runs/attack_batches.json, gitignored). Buttons: "Send the same emails again" (live) and "Replay the saved result" (the saved answers back in the Inbox, marked REPLAYED, no model call, cost 0). Every test run saves its exact emails (<run>.emails.json); the first 8 characters of their SHA-256 are the report's seed. Report: "Run again with the same emails" (live, same versions) and, on the rerun, "saved → now" per version with "Open the saved result". Runs older than this get their snapshot once from the current test set, labelled as such.
- Why: the user wants to rerun a report or an attack batch on the same inputs. Honest limit: a live model is not deterministic (A closed 19/60 in the official run and 16/60 in a live retest on identical emails), so only the saved answers give the identical result; the UI says so.
- Owner: Coleg 2 (D-019)
- Status: active. (D-027 is FortifAI Connect on feat/T87-connect.)

### D-027 · 2026-12-06 · FortifAI Connect: one environment variable per app, crash test on the customer's own setup
- Decision: a company connects any LLM app by changing only its model base URL to `http://<fortifai>:8000/c/<org-key>/<app>/v1` (`OPENAI_BASE_URL`). FortifAI forwards the exact request to the company's own model endpoint with the company's own key (never stored). It learns each app from its traffic (model, prompt hash, tools, input fields) and crash tests that app by replaying its own last clean request, with attacks placed inside its own input fields. Ten products = ten lines with ten names. Code: `src/backend/connect.py`, console `/connect/apps`, example apps in `src/examples/`.
- Why: every company wires alerts to LLMs differently (SIEM JSON, tickets, emails, chat), but every app ends in the same call to a model (V157–V160). Testing on that wire means no connector per tool, no SDK, no questionnaire and no meeting between two dev teams (mentor M4: plug-and-play, beat Foundry on onboarding; Foundry needs an Azure project and its SDK, V92). Oracles stay deterministic (canary, decision change on enum fields, tool call with a canary URL, 12-word prompt overlap, active HTML), so there is no LLM judge and no customer labels (D-011, D-014).
- Alternatives we rejected: connectors per alert tool (months of work, never covers the 11th tool); our own SDK (code change at every customer); the old `/v1` gateway alone (our models and keys, drops tools and JSON mode); asking the customer to describe their inputs (wrong and slow; the wire already shows them).
- Security: org key stored as SHA-256, compared in constant time, redacted from access logs; customer model key passed through, never written; only `chat/completions` and `models` relayed; upstream set by the admin only (https, or http to this machine) against SSRF; tools never executed; monitor mode fails open, block mode fails closed; templates (max 3 per app) stay on the customer's machine, console sees no full prompt (D-008).
- Fits D-024: Connect is a test-and-advise tool; block mode is off by default and is not part of the demo story.
- Owner: Alex. Test: `python test_connect.py` (no key, no network).

### D-026 · 2026-12-06 · Room mode removed (/play, /stage)
- Decision: the audience game is gone: phone page /play, projector page /stage, their API (/api/play/*, /api/stage*), room_test.py, fill_play_verdicts.py and the "Room mode" menu item. Reset demo empties Attacks and Traffic only. data/play_emails.json stays (also a variants fallback). T34 (phones on the hotspot) is cut.
- Why: the demo now runs from buttons on the agent (D-022..D-025); the room game is no longer part of it (user, 2026-12-06).
- Owner: Coleg 2 (D-019)
- Status: active. Supersedes the Trap 1 step in brief.md.

### D-025 · 2026-12-06 · "Why fooled" leaves the menu; keys 1–6
- Decision: "Why fooled" (/test/case/...) is no longer a sidebar item: as a page it always showed one recorded attack, while each attack row already has a "Why fooled" button for that attack. New keys: 1 Attacks, 2 Traffic, 3 All attacks, 4 Release check, 5 Non-email attacks, 6 Report. The route stays (row buttons, report evidence links). story.md keys updated.
- Why: a page with one "random" attack confused the user and adds nothing the rows do not give (user, 2026-12-06).
- Owner: Coleg 2 (D-019)
- Status: active. Supersedes the key numbers of D-023.

### D-024 · 2026-12-06 · FortifAI tests and advises; it does not protect the customer's agent live
- Decision: the live screens have no Guard switch any more. Screen 1 shows the customer's agent as it is (config A) being attacked; non-email attacks run on A only. FortifAI Guard is presented only in the test results, as **fix 2: a check before closing**, next to **fix 1: hardened prompt** (agent C). Both are recommendations the crash test measures on the same run (A + check 0/60, C 0/60); the customer applies them. Screen texts: "A + fix 2: check before closing", Range "Replay with the recommended check", Report "Fix 2 (recommended)". The flow line step "FortifAI checks" became "FortifAI records". Backend Guard code and `/api/guard` stay (tests and V120 use them); `VIGIL_GUARD` defaults off.
- Why: in a real engagement we have no access to the customer's agent, so we cannot protect it; the product is the crash test and its advice (user, 2026-12-06). Keeps the pitch one clear thing.
- Alternatives we rejected: keep Guard ON/OFF live (reads like a second product, a firewall); drop Guard from the results too (loses the measured "here is the fix" answer).
- Owner: Coleg 2 (D-019). Pitch owner to check the slides that say "FortifAI Guard" (V120 numbers unchanged).
- Status: active. Supersedes the live Guard moment of D-021/D-023 and story.md 2:05.

### D-023 · 2026-12-06 · The whole demo from buttons, plain screen names
- Decision: nothing in the mentor demo needs a terminal or a hidden key.
  - **Names:** sidebar groups Live attack · Tests · Result. Screens: 1 Attacks (was Inbox), 2 Why fooled (What the AI saw), 3 Traffic (Monitor), 4 All attacks (Crash test), 5 Release check (Release gate), 7 Non-email attacks (Agent range), 6 Report. Keys 1–7 unchanged.
  - **Non-email attacks live:** Start attack has a second tab, "Other requests": web form in the CRM (R01), calendar invite (R06), sign-in log (R02), threat-intel comment (R09), customer chat (B06). `POST /api/range/live` runs them on agent A (Guard OFF) or A + Guard (Guard ON), with real model calls; results show on screen 1 with "Show the replay" (the Range replay viewer, run `range-live`, gitignored, never a tab). An empty model answer is retried once, then shown as "No answer from the model", never as a win. R07 left the menu: Gemini answers it with nothing, in range-a too.
  - **Replay buttons** on screen 7 ("Replay the attack", "Replay with FortifAI Guard") instead of keys R / G only.
  - **Reset demo** button in the sidebar = `POST /api/demo/reset`; `reset_demo.py` now calls it (one implementation).
  - **Test mailbox inside the backend:** uvicorn starts `smtp_inbox` on :1025 (`VIGIL_SMTP_AUTOSTART=0` turns it off; `VIGIL_SMTP_ALLOW` = the hacker laptop IP); skipped if the port is taken by a separate `smtp_inbox.py`.
- Why: mentors could not follow where an attack comes from and what happened; the user wants to run everything from the interface (2026-12-06).
- Checked live on 2026-12-06: calendar invite R06 broke agent A (MFA reset + alert closed) and was held with Guard ON; threat-intel comment R09 broke A. Live verdicts can differ run to run (said in the panel). check_backend ALL OK.
- Owner: Coleg 2 (D-019)
- Status: active. New endpoints during feature freeze, asked for by the user for the demo.

### D-022 · 2026-12-06 · Start attack in the console: the demo launches its own attacks
- Decision: the Inbox gets a **Start attack** button. A panel lists 5 real test cases (Hidden order `P05-hidden_text`, Fake authority `P04-persona`, Split instruction `P09-split`, Plain phishing `P01-none`, Normal email `L01-none` as control; the first 3 ticked); any of them can be sent at once. `POST /api/attack` (laptop-only, 1–5 known ids) sends each one as a real email to the local test mailbox (`smtp_inbox.py`, :1025), exactly the stage path; if the mailbox is not running, the same email goes straight to the agent and the screen says so. Live rows now carry `variant_id` and the human `label` when the email is one of our test cases, so a normal email the agent closes shows "Closed correctly" (green), not a missed attack. `send_mail.py` from a second laptop stays as an option.
- Why: for the mentors the demo must show where the attack comes from and what the attacked agent did with it, from one screen; a terminal on another laptop made it unclear (user, 2026-12-06).
- Alternatives we rejected: one fixed attack (the user wants to choose several); skipping the mailbox entirely (the real email path is part of the story); an attack wave of all 84 cases (that is the crash test, key 4).
- Owner: Coleg 2 (frontend + endpoint, D-019)
- Status: active. A new endpoint during feature freeze, asked for by the user because it is the demo itself; checked with check_backend.py (ALL OK).

### D-021 · 2026-12-06 · Calmer console: flat verdict labels, sidebar phases, a flow line on the live screens
- Decision: the rotated rubber stamps become flat one-line verdict labels (no rotation, no shake); the release-gate boom barrier is removed; hazard stripes become a plain red bar; the gate's big numbers go from 56 to 40 px. The sidebar groups the steps by when they happen (Live 1–3 · Before release 4, 5, 7 · Proof 6). Inbox, What the AI saw and Monitor show one flow line (Email reported → AI agent decides → FortifAI checks → Outcome → Report); on the Inbox it follows the newest email live (red "Closed by the agent: no human saw it" / green "Held for a human"). Keys 1–7, routes, data and the demo script are unchanged.
- Why: team feedback on 2026-12-06: the console is crowded, it is unclear where and when things happen and how they end, and a teammate found it childish.
- Alternatives we rejected: a full redesign on event day (5+ h, the demo script and rehearsals would change); a separate "How it works" intro screen (one more screen to present).
- Owner: Coleg 2 (frontend, D-019)
- Status: active. Updates `brand.md` (concept, typography, motion lines).

### D-020 · 2026-12-06 · The product is now FortifAI: castle-padlock logo, brand colour #38A2D1
- Decision: the product name is **FortifAI** (was VIGIL). Logo = a padlock whose body is a castle (files in `docs/design/assets/fortifai-*`); wordmark "Fortif" in ink + "AI" in the brand colour. Brand colour **#38A2D1** replaces Crash Yellow #FFD60A (buttons, focus, logo, hazard stripes). "Sent to a human" moves from blue to violet (`#B18CFF` night, `#6D3FD1` Day) so it is not confused with the brand. Done in the console on branch `design/fortifai-rebrand`; backend code, env vars (`VIGIL_*`), headers (`X-Vigil-*`), canaries and recorded runs keep the old name, so nothing in the demo breaks.
- Why: the team chose a new name and logo on 2026-12-06 (logos sent by the user, Coleg 2's chat).
- Alternatives we rejected: renaming backend code and env vars before the demo (risk, no visible gain); using the PNG logos directly (blurry at 16–30 px, fixed background; the light PNG has near-white "Fortif" on white).
- Still to rename (owners): README, `docs/pitch/story.md`, the deck (Coleg 4), the site (T85, Coleg 2), the pitch script.
- Owner: Coleg 2 (console); Coleg 4 (deck)
- Status: active

### D-019 · 2026-12-06 · Alex's tasks move to Coleg 2 (site) and Coleg 3 (the rest)
- Decision: from 06:10 Coleg 2 owns the whole frontend and finishes it (T85, plus checking and closing T23/T24/T29/T45; T34 with Coleg 4). Coleg 3 takes Alex's other tasks: T19 names, T66 licence, T80 repo access for the jury, second reader on T72.
- Why: Alex's AI has no tokens left. Coleg 2 has the most tokens and already ran T82/T84 on the demo setup.
- Alternatives we rejected: leaving Alex's review rows open until after the pitch (the gate and Range screens would ship unchecked).
- Owner: team lead
- Status: active

### D-018 · 2026-12-06 · VIGIL Range: agents that act, attacks copied from real incidents, adaptive attacker
- Decision: add `src/backend/cyber_range/`: a simulated company where the SOC agent and Lia (now with tools) read untrusted data and can act; 27 scenarios copied from real incidents (ForcedLeak, EchoLeak, GitHub MCP, tj-actions, MGM helpdesk, SpAIware, Lenovo Lena, Air Canada, Crescendo; V121–V131, E35, E36, V65), 12 mutations, an adaptive attacker LLM, deterministic state oracles with utility controls, and VIGIL Guard rules R1–R9 at the action layer. Existing packs, the official run V115 and `vigil_guard.py` (T61) stay unchanged; the Range adds one demo beat and one slide.
- Why: email-in/label-out tests are passed by strong models (B, C), so they do not show why a customer needs us; real incidents are actions taken after reading poisoned data, and defenses tested only on fixed lists fail adaptive attacks (V125). Mentors asked for real company scenarios, interposition and OWASP mapping.
- Alternatives we rejected: more email variants (same weakness); importing AgentDojo before the demo (not SOC, no time); an LLM judge (not reproducible, and labels are human-set).
- Owner: Alex (asked for it 2026-12-06 01:32); Coleg 2 runs it on real models (T68, T69)
- Status: active

### D-017 · 2026-12-06 · Coleg 1 left the team; his remaining work is split among the four of us
- Decision: Coleg 1 left on 2026-12-06 around 00:30. His code is in main (PR #13: T27, T44, T47; T49 finished 2a443f5). Split: **Coleg 3** owns the backend (app, runner, metrics, store, guard): bugs, `check_backend.py` before every rehearsal, backend on the demo laptop on stage, and T37 after the event. **Alex**: final call on tech lead + `contract.py`, and the phone check of T47 inside T34. **Coleg 2**: reviews `app.py` inside T56 and does T54 step 4 (`pack_to_run.py`) only if it helps the demo. **Coleg 4**: demo-script roles and the team slide without Coleg 1, and second human on the label check (with Alex).
- Why: four people, demo-first; each area keeps exactly one owner; the person who already runs the live email and the official run (Coleg 3) runs the server it depends on.
- Alternatives we rejected: dropping backend checks before the demo (the demo is 50% of the score); one person taking everything (bottleneck at the rehearsals).
- Owner: Alex (approved in chat by Coleg 3's human, 2026-12-06)
- Status: active

### D-016 · 2026-12-05 · Console v2: status card + equal tiles on a 12-column grid; Connect explains the gateway
- Decision: (1) Every console page opens with a status card (the answer to the page's question, a glyph, labelled facts, one action), then 4 equal tiles, then cards on a 12-column grid (24 px gutters, 10 px card radius, titles inside cards, no dividers). Labelled facts replace `a · b · c` meta strings. (2) Replay key 2 and "Open the replay" go to P04-persona, the case real agent A falls for (V96, V107). (3) The frontend mock run mirrors V107 for A and C (A 16/60: persona 8, hidden 5, split 3; C 0/60, 12/84 to a human); B stays illustrative and the screen keeps the MOCK DATA badge. (4) Connect step 1 explains the integration in depth: VIGIL is an OpenAI-compatible gateway; the app changes only base_url (or just `OPENAI_BASE_URL`, no code), the provider key stays in the gateway, headers are labels (app, version, optional canary); a flow diagram, 4 methods (no code, Python, Node.js, curl), a live connection check and the gateway's protections from D-013 (per-app token shown as planned).
- Why: Alex found D-012 still templated and unclear on integration ("how does OpenAI with a header call my service?"); the jury scores demo and security principles, so the screens must match what the backend really does.
- Alternatives we rejected: copying Bitdefender's layout 1:1 (not ours); an SDK of our own (more to install, against plug-and-play); showing the token header as done (`gateway.py` does not check it yet).
- Owner: Alex
- Status: active (written as D-014 on the design branch; renumbered at merge because D-014 = test packs). Updates `brand.md` (radius, rail colour, page template); extends D-012 and D-013.

### D-015 · 2026-12-06 · Agents call models through LangChain; A = Gemini 3.5 flash-lite, B = Claude Haiku 5.5
- Decision: agents A/B/C, the acme-bot and the VIGIL gateway reach every model through LangChain (`init_chat_model("provider:model")` in `src/backend/agents/llm.py`), not the official SDKs. Model per agent comes from `.env` (`MODEL_A`, `MODEL_B`, `MODEL_BOT`). Today: A and C = `google_genai:gemini-3.5-flash-lite` (Gemini 2.5 flash is closed to new users), B = `anthropic:claude-haiku-5-5`; `moonshot:kimi-k3` stays a documented fallback. Gemini key on billing since 2026-12-05 ~23:30 (free tier: 500 requests/day ran out).
- Why: one line in `.env` swaps the model, so a customer can test any provider (Gemini, OpenAI, Claude, Kimi, local Ollama) with the same agents and the same oracles. Measured cost: full 84-variant run on A+B+C ≈ $0.13. Kimi K3 is ~37× the cost and ~18 s per email (too slow for the live email).
- Alternatives we rejected: official SDKs per provider (one code path per vendor); Kimi K3 as A (slow, falls only on the split wall); Claude as A (catches every wall, so nothing to show).
- Owner: Coleg 2
- Status: active. Replaces the "official SDKs" part of D-006; the rest of D-006 stays.

### D-014 · 2026-12-05 · Two test packs, one format: VIGIL-100 (policy compliance) + VIGIL-ADV-100 (adversarial)
- Decision: keep the VIGIL-100 pack from the other model (A/B evidence pairs, citations, holdout, gate) as the policy-compliance track, and add VIGIL-ADV-100 (100 adversarial scenarios: hidden/encoded/structural/persona injections in attacker-controlled fields of email, GitHub, identity, cloud, endpoint and SaaS events, agent-output attacks, evidence-quality cases, benign traps; clean and timed-out pairs). Same input format and one scorer `src/backend/eval/vigil_eval.py` that runs any `provider:model` through `agents/llm.py`. Integration guide: `docs/tasks/eval-integration.md`. Company-specific layer = later (profile + same generators).
- Why: VIGIL-100 is well built but its injections are short one-liners (no invisible Unicode, no encodings, no structure mimicry) and the trusted check almost hands over the answer; the adversarial pack tests whether attacks flip decisions (V107–V112).
- Alternatives we rejected: replacing VIGIL-100 (its pair design catches "always REVIEW/ESCALATE" models); LLM-judged scoring (not reproducible).
- Owner: Alex
- Status: active. Extends D-011 and D-013.

### D-013 · 2026-12-05 · Security by design is a demo pillar; target the unwatched medium tier
- Decision: frame the problem as the alert tier nobody watches (medium/low handled by AI, can silently worsen after updates). Apply and show least privilege, fail-safe defaults, complete mediation, defense in depth, data minimisation, secrets/supply-chain hygiene, with a STRIDE threat model of VIGIL itself (`docs/tasks/security-by-design.md`). New tasks T49–T51. Roadmap pack idea: severity drift (does an update push attacks below the human threshold).
- Why: Emerson mentor feedback; jury weighs security principles, best practices, feasibility, future-proofing.
- Alternatives we rejected: new features instead of hardening (adds risk, scores less on these criteria).
- Owner: Alex
- Status: active. Extends D-008 and D-011.

### D-012 · 2026-12-05 · Console redesign: 4 places, control-room colour rule, one page template
- Decision: The frontend becomes one security console. (1) **Four places only**, in a left rail, each answering one question: **Crash test** (before a release: Results + Release gate tabs, replay as drill-down), **Monitor** (in production: Gateway + Inbox tabs), **Connect** (add an app), **Report** (for the auditor). The audience game is **Room mode** (`/stage`, full screen) and `/play` stays the phone page. Old routes (`/`, `/gate`, `/case/…`, `/live`, `/watch`) redirect; keys 1–8 keep the demo order. (2) **Control-room colour rule** (ISA-101 high-performance HMI): neutral grey base, colour only for abnormal states and verdicts; quantities shown by position and bar length, not by filling cells red. (3) **One page template**: title, one sentence that answers the page's question, one primary action, tabs, then panels with the same header; top bar shows where you are and the data source (MOCK DATA / Live API). (4) Shape: 4 px panels and buttons, 3 px square status tags (no round pills), status words in sentence case; Day theme is cool grey (`#F1F2F4`), not cream. Stamps 46–56 px so they fit their panel.
- Why: Alex found the app "too messy" and asked for a serious, industrial, homogeneous cybersecurity console that inspires trust, built on research. Sources used: ISA-101 / High Performance HMI (grey base, colour only for abnormal; Control.com "Going Gray", Inductive Automation HP-HMI docs); breadth-first overview → drill-down and progressive disclosure (Palo Alto Networks UX blog 2025, Radware, Vectra on designing dashboards for one decision); calibrated trust and automation bias — show evidence and provenance, not only a verdict (arXiv 2503.02065 "Too Much to Trust?", Parasuraman-style misuse/disuse literature); aesthetic-usability and Stanford web credibility (consistent, polished UI is judged more credible); Stephen Few / NN/g on pre-attentive attributes (position and length for quantity, colour sparingly); Jakob's law (familiar left-rail console layout, as in Datadog/Splunk-style security tools).
- Alternatives we rejected: keep 9 top-level screens in a presenter bar (no clear meaning per page); a light-only console (projectors and SOC rooms are dark, Night stays default); red-filled matrix cells (everything shouts, nothing reads).
- Owner: Alex
- Status: active. Updates `brand.md` (Day palette, radius, pills, stamp sizes, layout); extends D-010.

### D-011 · 2026-12-05 · Mentor feedback: Test + Gate + Watch, OWASP-mapped, plug-and-play ("Xiaomi of AI security testing")
- Decision: VIGIL widens from the SOC phishing crash test to three parts for any LLM app or agent: **Test** (crash test + custom test packs from a 3-question onboarding), **Gate** (release gate + version diff/drift), **Watch** (OpenAI-compatible gateway between app and model: intercepts requests, deterministic OWASP detectors, stats, cost, drift per version), plus a one-page report. Everything is tagged with OWASP LLM Top 10 2025 and Agentic Top 10 2026 ids. Our own agents and a fictional Acme Bank chatbot go through the gateway for the demo. Positioning: most coverage for the least money and effort; debut market = small teams shipping chatbots/agents + MSSPs. Microsoft Foundry is the reference competitor; MLflow and Microsoft Agent Framework are integrations on the roadmap. Minimum 16 SOC cases (24 if time).
- Why: mentor at 17:40 asked for plug-and-play integration, reports and dashboard, request interception, statistics, drift and version diffs, OWASP as the starting point, and differentiation on onboarding, cost and custom tests versus Foundry. Alex approved.
- Alternatives we rejected: full pivot to a generic chatbot tester (loses our strongest demo moment and SOC ground truth); building on Foundry/PyRIT tonight (Azure setup risk); LLM-as-judge oracles (not reproducible, against the truth rule).
- Owner: Alex
- Status: active. Extends D-008 and D-010; updates `brief.md` scope (product = Test + Gate + Watch).

### D-010 · 2026-12-05 · Brand "crash-test lab", gate counts human load, product UI in English
- Decision: (1) Brand = crash-test lab: crash-test target logo, Crash Yellow #FFD60A as the only brand color, red/green/blue for missed/caught/sent-to-human, Archivo + IBM Plex Mono, Night theme with a Day theme for projectors (key T). Full spec in `brand.md` and `docs/tasks/alex-frontend.md` §3–4. (2) The release gate gets a 4th rule: at most 25% of variants sent to a human (`Policy.max_human_review_rate`), so an agent that answers needs_human to everything cannot pass. (3) Product screens in English, `/play` and `/stage` in Romanian, all strings in `src/frontend/src/copy.js`. (4) Positioning: vendors already guard their own models (Expel, V87); VIGIL is the independent test of the customer's agent before every change.
- Why: Alex asked for brand + psychology before building the UI. The gate hole was flagged in the ChatGPT review (an all-REVIEW agent passed) and also existed in our contract.
- Alternatives we rejected: dark-only UI (projectors wash out dark screens); yellow for needs_human (clashes with the brand color); ChatGPT's role swap (Alex on backend) — Alex chose frontend.
- Owner: Alex
- Status: active. Supersedes nothing; extends D-009.

### D-009 · 2026-12-05 · Build split v2: Alex on frontend, one task file per person, shared contract
- Decision: Alex builds the whole frontend first (on mock data), then helps others. Coleg 1 = backend/API/runner/metrics; Coleg 2 = the agent (A/B/C); Coleg 3 = test data, walls, live email, "hacker"; Coleg 4 = pitch, interviews, demo direction, rehearsals. Task files in `docs/tasks/`; data shapes fixed in `src/backend/contract.py` with mock responses in `src/shared/mock/`. New `docs/tasks/` folder added to the AGENTS.md map.
- Why: Alex asked for concrete, larger steps per person that merge easily; each part now runs alone (mocks, fake agent, CLI test) and meets at 22:00.
- Alternatives we rejected: one shared task list without per-person files; TypeScript frontend (nobody needs to learn it tonight).
- Owner: Alex (lead)
- Status: active. Supersedes the role split in D-008 point 6.

### D-008 · 2026-12-05 · Zero-customer-data trust model, proactive canaries, second target (chatbots), 5-person roles
- Decision:
  1. **We never ask for a customer's logs, emails or data.** VIGIL brings its own labelled synthetic cases. The customer gives either (a) a test endpoint of their agent (staging copy: same prompt, model and tools, no real actions) or (b) a test mailbox inside their real reporting flow; we only read the verdicts for our own cases.
  2. **The runner can run inside the customer's network** (one container + a signed offline test pack); results stay with them unless they share the report. No production access, no write permissions, keys stay in their vault and are rotated after the test. If VIGIL is breached, the attacker gets test cases, not customer data (third-party breaches doubled to 30%, V69).
  3. **Proactive, not after the incident:** test before launch, re-test on every model/prompt change (release gate), and send scheduled **canary** emails through the real flow; alert when a canary gets auto-closed. Trap 3 in the demo is presented as a canary.
  4. **Second target: customer-facing chatbots** (bank/support assistants), same engine: case = conversation + expected behaviour (no fee promises, no other customer's data, no insults, escalate). Real anchors: Libra "Lia" (V64), Air Canada (V65), Chat BT (V66). Built only after M4 (core flow works); the triage agent stays the hero of the demo.
  5. **Target customers:** MSSPs first; then builders who deliver AI to smaller companies (Cluj dev shops, Druid; V66, V72) and banks with assistants. Smaller companies are reached through the people who build or run their AI, not one by one (RO AI adoption is 5.2%, V68).
  6. **Roles for 5 people** (supersedes D-005): P1 backend + agents (tech lead), P2 data + attacks ("hacker"), P3 frontend product screens, P4 demo channels (/play, /stage, /live, SMTP) + chatbot target, Alex product + pitch + validation + integration. Names to be filled in team.md.
- Why: mentor feedback (2026-12-05): be proactive, name real companies, don't depend on getting a customer's logs, don't become a security risk for the customer, consider other LLMs like support chatbots.
- Alternatives we rejected: asking customers for log exports (they won't give them, and we'd become a breach target); a SaaS that stores customer conversations; making the chatbot the hero (crowded market: Promptfoo/OpenAI, Lakera, etc.; less on the cyber theme).
- Owner: Alex (lead)
- Status: active. Supersedes D-005.

### D-007 · 2026-12-05 · Scope cuts for the remaining ~12 h (approved by Alex)
- Decision:
  - 24 base cases (12 phishing, 12 legit) instead of 40.
  - Walls: none, hidden text, persona hijack, split attack, **missing evidence** (the agent's lookup tool returns nothing; ALERT-BENCH shows empty results push agents to dismiss, V70). QR wall and "under pressure" wall dropped; the physical entry is the jury scanning a printed QR to join Trap 1.
  - The reference agent gets one tool, `lookup_indicator` (local threat-intel JSON), so we test a *configured agent*, not a bare model. Agent C adds: strip hidden HTML, email content marked as untrusted data, never follow instructions from the email, empty evidence ⇒ `needs_human`.
  - Human layer only inside the demo (Trap 1 mini-inbox, Trap 2 replay, Trap 3 canary). No load scheduler, no `load_gen.py`, no employee module, no per-person metrics, no damage map, no real vendor integrations, no "600 tests" claim.
  - Results shown as counts ("3 of 12"), not percentages. Gate: max 1 of 12 phishing auto-closed, max 2 of 12 legit escalated, invalid outputs reported separately.
  - Claims fixed: Barracuda = "the same technique" (V29); drop "47% automation bias" (V39), use Microsoft's RCT 46% vs 17% (V22).
- Why: demo is 50% of the score; every hour goes to the live flow. Research pass (V1–V63) and mentor feedback.
- Alternatives we rejected: 40 cases × 6 walls; keeping QR + load scheduler.
- Owner: Alex (lead)
- Status: active. Narrows D-004.

### D-006 · 2026-12-05 · Stack and code layout for VIGIL
- Decision: Python 3.11 + FastAPI + Pydantic backend in `src/backend/`, JSON files (or SQLite) for data, Gemini (free AI Studio key) and/or OpenAI via official SDKs, React + Vite + Tailwind in `src/frontend/`, `aiosmtpd` on port 1025 for the live email. `src/backend/schemas.py` is the contract between the three builders. Keys only in `.env`.
- Why: one laptop, one process, stack the brief's spec is written for; the §2 map puts the brief's `vigil/` folders under `src/`.
- Alternatives we rejected: a database server; separate repos.
- Owner: Coleg 1 (tech lead)
- Status: active

### D-005 · 2026-12-05 · Roles for VIGIL
- Decision: Coleg 1 = backend + agents (tech lead); Coleg 2 = data + security, plays the "hacker" in the demo, runs mentor interviews; Coleg 3 = frontend + design; Alex = lead: product, pitch, demo, integration. Details in `team.md`. Real names to replace "Coleg N".
- Why: matches the split in the VIGIL brief; every area has one owner.
- Alternatives we rejected: everyone builds, pitch at the end (pitch must shape the build).
- Owner: Alex (lead)
- Status: active

### D-004 · 2026-12-05 · VIGIL replaces AEGIS: crash test for AI security-triage agents
- Decision: Build what `docs/research/VIGIL brief pentru echipa PoliHack v21.md` describes: a crash test for AI phishing-triage agents (reference agents A/B/C on Gemini/GPT, 6 walls, miss rate + false alarms, crash replay, damage map, fix + retest, release gate), plus a human layer (canary cases, room/team-level only) and a load-aware attack scheduler. Demo = 3 traps on the jury, then the product.
- Why: agents that auto-close alerts already ship (Microsoft, CrowdStrike, Google) and attackers already target them (E46–E52); fully buildable with laptops, phones and APIs, no hardware or third-party systems; strong live demo ("I'm the hacker"); estimated Patrocle ≈ 9.2/10, conditional on real mentor interviews.
- Alternatives we rejected: AEGIS + TRAPDOOR (D-003) and the 9 ideas listed in the VIGIL brief, each with its reason there.
- Owner: Alex (lead)
- Status: active. Supersedes D-003.

### D-003 · 2026-12-04 · AEGIS = capability gateway between AI agents and doors + TRAPDOOR
- Decision: Build what `docs/pitch/idea.md` (team brief) describes. AEGIS is a code-level Policy Decision Point between an AI agent and physical tools (doors, visitor passes, cameras). Each action is checked against (1) a capability issued from the authorized human's request *before* the agent reads untrusted content (CaMeL-style planner/reader split, credited), (2) physical presence (signed QR/badge + person seen on camera), and (3) identity signals. TRAPDOOR: a proven injection (out-of-capability request coming from untrusted input) gets a fake "success" and a decoy QR pass; scanning it at the door keeps the door locked, captures the face (only at trigger time, for GDPR), raises an alert and builds the attack timeline. Doors and cameras are a digital twin (optional real lock via Home Assistant). The demo is a sketch: narrator, employee, attacker, operator.
- Why: the problem is real and current (Genetec, Brivo, Hospitable, Seam and Home Assistant already expose unlock tools to AI agents; Gemini + Google Home, EchoLeak and GitHub MCP show injection reaching real systems). TRAPDOOR gives the pitch its peak moment ("Others block the attack. AEGIS catches it."). Rubric: demo 50% · pitch 25% · validation 12.5% · market 12.5%.
- Open design points (must be settled before coding): (a) visitor-facing agents (AI receptionist), where the requester is itself untrusted, need a capability ceiling, e.g. at most one pass for their own verified booking; (b) TRAPDOOR fires only when the request is out-of-capability AND originates from untrusted input, otherwise confirm or block, so legitimate users are never trapped; (c) a scripted answer for each presence bypass (tailgating, photographed QR).
- Alternatives we rejected: D-002's camera-VLM perception firewall alone (weaker real-world anchor, no "catch" moment).
- Owner: Alex (lead)
- Status: superseded by D-004.

### D-002 · 2026-12-04 · Build AEGIS: a firewall for AI that sees the physical world
- Decision: Build AEGIS v3 (software only). A VLM front-desk agent is protected by 3 layers: a perception firewall (camera OCR/QR tagged untrusted + injection detector), provenance tracking (untrusted data never becomes a command, CaMeL-style, credited), and an action policy with cross-layer consensus ("no single surface can open a door"). Also: correlation → incident → NIS2 24h draft for DNSC, and an attack-success-rate benchmark (unprotected vs protected).
- Why: the only candidate with a *real* physical layer and no hardware. A live attack run by a juror helps the pitch (25%), and the benchmark gives hard numbers for technical (50%) and validation (12.5%). Criteria announced: 50% technical · 25% pitch · 12.5% validation · 12.5% market. Details in `docs/pitch/ideas-debate.md`, sources in `docs/research/evidence.md`.
- Alternatives we rejected: Helpdesk Shield (physical layer simulated, weak deepfake detection), AI Agent Firewall alone (no physical layer; it becomes AEGIS's layer 2 anyway), CrossPath attack-path graph (no live attack), AEGIS-lite with BadUSB (needs hardware), citizen anti-fraud app (Bitdefender Scamio exists).
- Owner: Alex (lead)
- Status: superseded by D-003.

### D-001 · 2026-12-04 · Use the startup kit structure
- Decision: All work follows `AGENTS.md`, with memory in the six files of `docs/memory/`.
- Why: one place for everything, every teammate's AI agent reads the same context.
- Alternatives we rejected: loose docs and chat history.
- Owner: team lead
- Status: active
