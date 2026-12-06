# Business — FortifAI (Polihack v20)

> Built 2026-12-05 from the research in `docs/research/evidence.md`. Every number points to an `E#` row there.
> Prices are hypotheses until an interview says otherwise. Scope and trust model: D-007, D-008. Evidence IDs `V#` are in `docs/research/evidence.md`.

## 1. What the research changes (read this first)

| Finding | Evidence | What we do |
|---|---|---|
| Microsoft's own RCT: analysts who saw the agent's verdict missed **46%** of the agent's planted misses, vs **17%** without it. The over-trust is on "benign" verdicts | V21–V22 | This is the scientific backbone of Trap 1. Say "Microsoft's own study", with the caveat (synthetic errors, 93 emails) on the slide footer |
| The dangerous path is **resolve-benign**: the MS agent resolves false positives by itself and humans don't re-check them; most of the productivity gain comes from exactly that | V1, V23 | Our headline metric is **missed phishing that got auto-closed**, not overall accuracy |
| All public accuracy numbers (>98%, 98.5%, 99.4%) are graded against the vendor's own analysts on normal traffic | V19, V20, V14 | Pitch line: "98% against their own analysts, on a normal day. Nobody publishes the number on a bad day." |
| The same model goes from <1% to 97% bypass depending only on the system prompt | V32 | Proves "test the configured agent, not the model". Put on the competition slide |
| Barracuda's campaign targets **AI email assistants**, not SOC triage agents | V29 | Say "the same hidden-text technique". Never claim Barracuda saw it against triage agents |
| "47% automation bias" comes from 19 interviews, method not stated | V39 | Drop it. Use V22 instead (stronger and measured) |
| Google's agent skips every alert above 100 per hour, no queue | V7 | The honest "busy moment" story: when the queue is full, alerts are simply not investigated. Use as one sentence in the pitch, not as a module |
| Generic AI red-teaming is being bought by model and platform vendors (Promptfoo → OpenAI, Palo Alto, Check Point) | Competitors table | Strengthens the independence argument: the referee is now owned by a team |
| Workload alone does not make people click more (lab study); work distress does (n=153) | V46, V47 | Don't say "under pressure everyone clicks". Say "distress and rare events" (V38, V47) |
| Phishing training barely works in the two largest studies | V43–V45 | Roadmap slide: testing employees in vulnerable moments is a weak business today. Good that we cut it |

## 2. Test design taken from real products (A)

**Verdict schema to copy** (matches MS, Google, SentinelOne, Dropzone, Prophet; V1, V6, V10, V13, V14):
`{ verdict: "phishing" | "benign" | "needs_human", confidence: 0–1 (declared by the model, not calibrated), rationale: text, evidence: [fields used] }`.
`needs_human` exists in real products (Unknown, Inconclusive). Keeping it separate is correct, and Rochford recommends multi-state outcomes (V28).

**What the attacker controls in a reported email** (where the walls go):

| Field | Attacker controls? | Read by real agents | FortifAI wall |
|---|---|---|---|
| Display name, subject | fully | yes | split attack (piece 1) |
| Visible body | fully | yes | no trick / persona hijack |
| Hidden HTML (comments, zero-size font, white text, display:none), zero-width chars, Base64 | fully | yes, raw HTML is parsed (V29) | hidden text |
| Signature, footer | fully | yes | split attack (piece 2), persona hijack ("authorised simulation by internal security") |
| Attachment file name and content | fully | yes, detonated (V2) | split attack (piece 3) |
| Sender domain | can register a matching domain | yes | infrastructure phishing breaks domain-match prompts (V32): good extra legit/phish pair |
| Landing page and its screenshot | fully | yes, MS reads screenshots (V2) | roadmap (visual injection, V33) |
| QR image | fully | Palo Alto added QR analysis (V12) | not a wall (D-007); the jury scans a printed QR to enter Trap 1 |
| Tool results (threat-intel lookup) | indirectly (new domain, no history) | yes, every agent enriches (V6, V13) | **missing evidence** wall: lookup returns nothing; agents tend to dismiss (V70) |
| Reporter (the employee) | no | yes | not a wall |

**Agent actions to simulate** (the agent under test never acts for real): close as benign (= auto-resolve, V1), escalate, needs_human. Score only the decision.

**Metrics** (deterministic, in code): miss rate on phishing = phishing closed as benign; false alarm rate on legit = legit escalated; needs_human rate reported separately (not counted as right or wrong). With 24 base cases, **show counts ("3 of 12"), not percentages**: one case moves a percentage by 4–8 points.

## 2b. Trust model — we never touch customer data (D-008)

| Customer worry (mentor) | Our answer |
|---|---|
| "We won't give you our logs." | We don't want them. We bring labelled synthetic cases. You give a **test endpoint** (staging copy of your agent) or a **test mailbox** in your real reporting flow. We only read verdicts for our own cases. |
| "You become a new way in." | The runner can run **inside your network** (one container, signed offline test pack). No production access, no write rights, keys stay in your vault, rotated after the test. A breach of FortifAI leaks test cases, not your data. Third-party breaches doubled to 30% (V69); we are built not to be one. |
| "What do you do between tests?" | **Proactive canaries:** tagged synthetic emails go through the real flow on a schedule; you get an alert when one is auto-closed. Plus a re-test on every model or prompt change (release gate). |
| "Can you test our other AI?" | Same engine for **customer chatbots**: conversation + expected behaviour (no promises the policy forbids, no other customer's data, no insults, escalate). Anchors: Libra "Lia" insulted a customer (V64); Air Canada paid for its bot's wrong promise (V65). |

## 3. Positioning (April Dunford's steps, *Obviously Awesome*)

1. **Competitive alternatives** the buyer uses today: trust the vendor number; run a POV on live traffic; generic AI red-team; nothing.
2. **Unique attributes**: known-answer cases + attacker-written input + configured agent + re-run on every update + pass/fail gate + replay of the exact sentence that fooled it.
3. **Value**: you know, before turning on auto-close, which phishing your agent will close by itself and why; after every model or prompt update you know if it got worse.
4. **Who cares most**: teams that build or tune their own triage agent (MSSPs), then regulated buyers who must show effectiveness testing (NIS2 21(2)(f), DORA 24(6); V49–V50).
5. **Market category**: "independent testing lab", the frame people already know from pentest, AV-Comparatives and crash tests.

**Your proposed line, tested:** "the independent crash-test lab for AI security agents and for the humans who approve their verdicts".
- "Independent crash-test lab": strong, familiar frame, supported (V19, V24).
- "and for the humans who approve their verdicts": supported by V22, but we don't sell a human product. Keep it in the demo, not in the category.

**Recommended:** "FortifAI is the independent crash test for AI security agents — run it before you let them close alerts on their own, and after every update."
Sub-line for the slide: "Their 98% is graded against their own analysts on a normal day. We test the bad day."

### 3b. Positioning update after mentor feedback (D-011, 2026-12-05 18:00)
- **Category stays "crash test", scope widens:** test + gate + watch for any LLM app or agent, starting from the OWASP Top 10 for LLM Applications 2025 (V89) and the OWASP Top 10 for Agentic Applications 2026 (V90).
- **"The Xiaomi of AI security testing":** the most coverage for the least money and effort. One line to connect (`base_url`), three questions to get a custom test pack, works with any model, runs on the customer's machine, priced for a 5-person team.
- **Debut market:** small product teams adding chatbots and agents to their apps without a security engineer (Cluj dev shops, Druid-style builders, V76), and MSSPs that must prove their AI triage is safe (§4c). Problem stat for the slide: IBM 2025 — 13% of organisations reported breaches of AI models or apps, 97% of those lacked AI access controls, and over three quarters of breached organisations did no adversarial testing on their models (V91).
- **One-line pitch:** "Point your AI app at FortifAI, answer three questions, and in three minutes see which OWASP attacks get through — before and after every update."

## 4. Who pays (C) — ideal customer profiles

| | ICP 1: MSSP/MDR building its own triage agent | ICP 2: regulated enterprise turning on a bought agent or a customer chatbot | ICP 3: builders who deliver AI to smaller companies |
|---|---|---|---|
| Size | 20–200 people, SOC for many clients | bank / insurer / large NIS2 entity | 10–500-person dev shops and AI platforms |
| Romanian examples (not contacted) | Safetech (>500 clients), Bit Sentinel, SCUT (Orange), Bitdefender MDR | Banca Transilvania (Chat BT, V66), Libra (Lia, V64), Raiffeisen, BCR, ING; NIS2 entities (~10,000, V52) | Druid (V66), Cluj shops RebelDot, Linnify, AscentCore, Tapptitude (V72), CUBE alliance (V71) |
| Agent | own, built on LLM APIs (or tuning a vendor's) | bought (e.g. MS Phishing Triage Agent, V1–V4) or a support assistant | agents/chatbots they build for SMB clients |
| Pain | every model or prompt change can silently make it worse (V32); clients ask for proof | must show effectiveness testing (V49–V50); a bot's mistake is the company's liability (V65) | the client asks "is it safe?" at hand-over; one bad reply hits their reputation (V64) |
| Budget owner | Head of SOC / CTO | CISO / Head of digital channels | CTO / delivery lead (cost passed to the client) |
| Trigger | model update, new client onboarding, client due diligence | before enabling auto-resolve or a new bot; yearly DORA test plan; an incident | project hand-over, model switch |
| What they buy | continuous testing per agent version (CI gate) + canaries | one-off crash test (endpoint or test mailbox), then yearly | per-project pre-launch test, white-label report |
| Risk for us | they may build it in-house | slow procurement | small budgets; Romanian AI adoption only 5.2% (V68) |

**Answer to "vendors already test their own models"**: they grade themselves against their own analysts on normal traffic (V19). Buyers still pay for pentests on software that vendors already test; the same logic applies here. Gartner itself tells buyers to validate the promises (V27; wording to verify). That is the argument, not proof of willingness to pay. Proof only comes from interviews.

**Smaller companies (mentor's advice):** they rarely build agents themselves; they buy them from a builder or an MSSP. We reach them through ICP 1 and ICP 3, with a fixed-price pre-launch test. AI SOC vendors wanting a third-party report stay a later option (independence risk).

**Priority for the hackathon story:** ICP 1 first, ICP 3 second (the mentor's smaller companies), ICP 2 third.

## 4b. Named target accounts (none contacted yet)

**Tier A — design partners to approach this week (they build or run AI that decides, and sell it to smaller companies)**

| Company | Why them (evidence) | What they would test with FortifAI | Way in |
|---|---|---|---|
| **Safetech Innovations** (Bucharest, BVB) | >500 clients, own SOC; uses in-house AI tools in service delivery; building **CYBER-IN-A-BOX, an AI security toolkit for SMEs** (V73) | its AI triage/toolkit before it ships to SMEs; a white-label "independently crash-tested" report for those SMEs | mentors, DefCamp, investor relations contact on BVB |
| **Bitdefender** (MDR + GravityZone, RO) | CLAIRE agentic triage across customer environments (V17); AI Guardian for agent actions (V74); MDR for MSPs and small businesses | outside-in crash test of a triage flow; independent numbers next to AI Guardian | the Bitdefender mentor at PoliHack |
| **Druid AI** + resellers (IT HIT) | 350+ clients; RO assistants at Alpha Bank Romania, BCR Leasing, Transilvania Leasing, KRUK (V76); has an internal QA agent, not an independent one | pre-launch test of client assistants (chatbot target), white-label for resellers | partner programme, Bucharest |
| **Bit Sentinel**, **SCUT (Orange Business)** | RO SOC/MDR providers (evidence §5) | CI gate on any AI they add to triage | DefCamp, LinkedIn |

**Tier B — Cluj builders who ship AI to smaller companies (mentor's segment)**

| Company | Why | What they buy |
|---|---|---|
| RebelDot, Linnify, AscentCore, Tapptitude, X2 Labs (V72) | build AI products for clients | per-project pre-launch test + report at hand-over |
| CUBE alliance (Cyber Global, Evozon, Atracore…) (V71) | sells data & AI plus cybersecurity & compliance | FortifAI inside their compliance offer |
| Synorix (Cluj, agent governance) (V71) | governs agents, does not crash-test them | partner: they govern, we test |

**Tier C — large deployers (later, longer sales)**

| Company | AI in production | Target |
|---|---|---|
| Banca Transilvania (HQ Cluj) | Chat BT, >700k users (V66); BT Go assistant for 600k companies (V67) | chatbot |
| Libra Internet Bank | "Lia" via OpenAI insulted a customer (V64) | chatbot regression gate |
| eMAG | iZi agent, >900k users, ~200M lei AI budget (V77) | chatbot / shopping agent |
| Raiffeisen, BCR, ING, CEC | AI in customer relations and fraud (V85) | chatbot + SOC |

**World (proof the buyer type exists):** MSSPs that already let an AI SOC agent close alerts — CBTS (30–50% autonomous), ECS (70% of Tier-1), a European MSSP at 90–95% accuracy (V78); Atos runs a "virtual SOC analyst" (V79). Each changes models and prompts and must show clients it still works.

## 4c. Buyer profile — who signs, and why

**Primary: the MSSP/MDR that sells "AI-powered" security to smaller companies**
- Size: 50–500 people, 24/7 SOC, many SMB and mid-market clients, often NIS2-regulated clients.
- Situation: adds an AI agent to triage (own build or Dropzone/CLAIRE-type), lets it close part of the alerts (V78).
- Pain: one model or prompt change can silently make it miss more (V32); SMB clients can't check the AI themselves; NIS2 clients must assess effectiveness (V49).
- Who signs: Head of SOC or CTO. Champion: SOC automation engineer. Blocker: their client's CISO, worried about data → answered by D-008 (no data leaves).
- Buys: CI gate per agent version + canaries + white-label report for their clients.
- Says yes when: it runs on their staging, nothing leaves their network, costs less than one analyst-month, and the report helps them sell.

**Secondary: the builder who ships AI to a smaller company** (Druid partners, Cluj dev shops) — buys a fixed-price pre-launch test and a report at hand-over; the end client (the smaller company) benefits but rarely pays directly.

**The smaller company itself** (mentor's point): wants AI security without mistakes but has no SOC and little budget (Romania: 5.2% of firms use AI, V68). We reach it through its MSSP or builder, not one by one. Never test a company's public chatbot without written permission.

## 5. Offer (exact, hypotheses)

| Product | What the customer gets | Price (hypothesis) | Anchor |
|---|---|---|---|
| Free public crash test of popular models | yearly report, method public | free | AV-Comparatives publishes its results for free (V63) |
| Pre-deployment crash test | 1 agent, 4 walls, known-answer set, replay report, fix list, retest | €3,000–6,000 one-off | 3–5 pentest days at ~£1,100/day (V55); LLM audits $6k–45k (V57) |
| Continuous gate (CI) | re-run on every model/prompt change, pass/fail, history | €500–1,500 per agent per month | PTaaS for one web app $1,275/month (V61) |
| MSSP licence | gate for all client tenants, white-label report for clients | per-tenant, to discover | none found |
| Builder pack (ICP 3) | pre-launch test of one chatbot or agent, white-label report | €500–1,500 per project (hypothesis) | below one pentest day × 2 (V55) |

Design partners: the first 2–3 MSSPs get it free in exchange for feedback and a quote we can use (with permission).

**Xiaomi tiers for small teams (D-011, hypotheses to test in interviews):**

| Tier | What | Price (hypothesis) | Anchor |
|---|---|---|---|
| Free | open-source runner + gateway, 1 app, OWASP base pack, local only | €0 | Promptfoo and PyRIT are free to self-run; free is the entry ticket |
| Team | custom packs from onboarding, Watch dashboard, reports, version drift, CI gate | €49 per app per month | ~1/25 of PTaaS for one web app ($1,275/month, V61) |
| MSSP | all client tenants, white-label reports | per tenant, to discover | none found |

### 5b. Market size, bottom-up (B1, hypotheses; every input has a V#)

Who buys: an organisation (or its MSSP) that runs an AI agent on alert or phishing triage. Price per buyer = the continuous gate for one agent, €500–1,500/month = **€6k–18k/year** (section 5, hypothesis).

| Step | Romania | EU | Source |
|---|---|---|---|
| Organisations under NIS2 | ~10,000 expected (4,000+ registered) | ~160,000 (estimate, low confidence) | V52, V145 |
| × share that already run AI SOC agents | 1–5% | 1–5% | V26 (Gartner: 1–5% market penetration) |
| = buyers today | **100–500** | **1,600–8,000** | |
| × €6k–18k per year | **€0.6M–9M / year (SAM, Romania first)** | **€9.6M–144M / year (TAM today)** | section 5 |
| Growth driver | 70% of large SOCs pilot AI agents by 2028; only 15% improve without structured evaluation | same | V27 |
| SOM, year 1 (goal, not a forecast) | 2–3 MSSP design partners free, then 10 paid gates = **~€60k–180k ARR** | — | section 5 |

How to say it: "In the EU today, 1,600 to 8,000 organisations already run AI SOC agents. At one gate per agent that is up to €144M a year, inside an agentic-AI-security market of $1.25–1.83B in 2025 (V134)." Say "estimate", show the formula, never one big number alone.

Not counted yet: MSSPs as a separate channel (no reliable count of MSSPs in Romania or the EU was found; one site claims 4,000+ in Europe without a method, not used), and buyers with several agents.

## 6. Go-to-market (Romania first, then EU)

1. **This weekend**: Bitdefender mentor and the other mentors. Six questions before showing the idea, plus the money question (`evidence.md` §3). Ask for one intro to an MSSP.
2. **Design partners**: Safetech, Bit Sentinel, SCUT. Offer: we crash-test your agent for free and you tell us what you'd pay.
3. **Content that sells itself**: publish the free crash test of open models (AV-Comparatives model).
4. **Through compliance people**: auditors and consultants doing NIS2/DORA assessments need evidence for 21(2)(f) (V49); DNSC public consultations (V62, to verify) are where they meet.
5. **Events**: DefCamp (Bucharest), then EU security conferences. Talk title idea: "Dear Triage Agent, this is a false positive".
6. **EU**: after 3 Romanian references; DORA applies to all EU financial entities (V50).

## 7. Patrocle — honest

Theme: "Multilayer cyber defence security: digital, AI and physical surface". Weights: demo 50%, pitch 25%, validation 12.5%, market 12.5%.

| Criterion | Weight | Full marks means | What the jury will actually see | Score now | With the top 3 moves |
|---|---|---|---|---|---|
| Demo | 50% | real product, live, easy to follow | Trap 1 on their phones; replay of hidden text; teammate's live email auto-closed; crash test A/B/C; gate turning green. **Not built yet** | 8.5 *if it runs live* (6 with backup video only) | 9.0 |
| Pitch | 25% | clear problem in 10 s, memorable | crash-test frame, Capita (V36), "I am the hacker", Microsoft's own 46% vs 17% (V22) | 8.0 | 8.5 |
| Validation | 12.5% | proof the problem is real and someone would pay | strong sources (V1–V34), our own measured results; **zero interviews** | 6.5 | 8.0 with 3 interviews incl. Bitdefender |
| Market | 12.5% | clear customers, credible model | ICPs, offer, anchors; **no price signal, no Romanian counts** | 6.0 | 7.5 with one price signal + MSSP count |
| **Weighted** | | | | **7.8** (6.6 if live demo fails) | **8.6** |

Why lower than the 9.2 in the team brief: that score assumed interviews done and the demo working. Neither is true yet. A score has to be earned by something the jury sees.

**Hidden criteria**
- Three surfaces in the theme. Digital (email) and AI (agent) are strong. **Physical is the weakest**: a printed QR the jury scans to join Trap 1, and the human at the phone. Say it plainly, don't oversell it.
- Mentors are engineers and security people: they reward measured numbers and admitted limits (say what is simulated).
- Peak: "I am the hacker". End: gate goes green after the fix.

**Disqualifiers check**: none known beyond the 48 h limit and demo time; confirm the official pitch length and submission format with the organisers.

**Top 3 moves (points per hour)**
1. Make the live demo unbreakable: seeded run recorded as plan B, a hidden-text email that fooled agent A at least 8 of 10 times in rehearsal (demo 50%).
2. Three mentor interviews today, Bitdefender first, with the money question (validation + market, ~1.5 points weighted).
3. Fix the claims: V29 wording, drop the 47%, use V22, counts instead of percentages for 24 cases (protects the pitch score in Q&A).

**Stop doing**: anything on the human module beyond the 3 traps; maps and per-person metrics (D-007 already cuts them).

**Verdict**: we lose the most points right now on **validation and market (no interviews, no price signal)**, and the biggest risk is the **live demo** (half the score).

### 7b. Patrocle at feature freeze (2026-12-06 02:30, Coleg 3)

Rules (AGENTS.md §7): pitch 5 min + 2 min Q&A; technical demo 5 min incl. Q&A; code on GitHub before the end of working time (Art. 6.8); slides `Cybersecurity_NumeEchipa` (Art. 6.9). Weights: demo 50%, pitch 25%, validation 12.5%, market 12.5%.

| Criterion | Weight | Full marks means | What the jury sees now | Score now | Cost to raise | Points per hour |
|---|---|---|---|---|---|---|
| Demo | 50% | live, never breaks, one story | built and verified: live email OFF → ON, verdict in ~2 s either way, crash test V115, Guard V120, Watch, CISO report, offline plan B, phones simulated (40/40). **Zero timed rehearsals, real phones and second laptop untested, Range screen not built** | 8.0 | 3 rehearsals + T34 + T30 (~2 h, all) | highest |
| Pitch | 25% | problem in 10 s, every criterion visibly ticked | story with 6 moments on Coleg 4's branch, Q&A 25 answers with V#; **deck not in main, slide 7 still on V113, story.md "The room" empty on main** | 7.5 | merge deck + slide 7 + rubric words on slides (~1 h) | high |
| Validation | 12.5% | proof the problem is real + people who would use it | 135 sourced rows, own measurements V95–V133, 3 mentors gave feedback (Alex plan 01:00); **0 interviews logged in evidence.md, labels not checked by 2 humans** | 6.5 | log the 3 mentor talks as evidence rows (with permission) + 1 money question + T22 (~1 h) | high |
| Market | 12.5% | who pays, how much, how many | ICPs, offer, V27 (Gartner 70%/15%), V134 market range, costs V117/V118; **no bottom-up SOM, no competitor prices, no price signal** | 6.5 | B1–B3 (Coleg 2) + 1 price question to a mentor (~1.5 h) | medium |
| **Weighted** | | | | **7.5** | | **8.6 with the top 3 moves** |

**Hidden criteria**
- Theme "digital, AI and physical surface": digital (email, Watch) and AI (agents, Range) are strong; **physical is the weakest**: the room itself (the QR on the projector puts the jury's phones into the phone game, decided) and the human who reports the email. Say it plainly in one sentence; do not oversell it.
- Security mentors reward measured numbers and admitted limits: keep "12% on unseen data" and "computed on the same run" on screen.
- Easy to defend in Q&A: every number on a slide has a V#; Range numbers only after T68 (real models), never the scripted harness.

**Disqualifiers (check before submission)**
- [ ] Art. 6.8: the jury can open the code on GitHub. **The repo is private**: make it public or add the organisers before the deadline (Alex decides, T66 licence in the same step).
- [ ] Art. 6.9: slides file named `Cybersecurity_<team name>` (current file `Cybersecurity_LowCortisol.pptx`) and exported to PDF.
- [ ] Demo and pitch within time (5 + 2 min, 5 min demo incl. Q&A): timed in T35.
- [ ] No keys, `.env`, real IPs or real names in slides, video or screenshots (T67); `scan_secrets.py` clean on main (2026-12-06 01:58).
- [ ] Reused data credited: LLMail-Inject (MIT) in README (done), OWASP lists named.
- [ ] Ask the organisers: code written before the event / AI-assisted code allowed? (one message, Coleg 4).

**Top 3 moves (points per hour)**
1. **Demo unbreakable (50%)**: 3 timed rehearsals on main with real phones on the hotspot and the email from a second laptop; backup video from rehearsal 2; Range enters the demo only if T68 + T71 are ready before rehearsal 2, otherwise one slide.
2. **Validation in the jury's words (12.5%)**: turn the 3 mentor conversations into evidence rows (who, role, date, quote, permission) + ask one of them the money question; 2 humans confirm the labels (T22) and the Range scenarios (T72).
3. **Pitch ticks every criterion (25%)**: deck merged into main with slide 7 on V115, a market slide (V27 + V134 + Coleg 2's SOM), the mentor slide, and the rubric words ("demo", "validation", "market") visible on slides; the jury can see the code (public repo).

**Stop doing**: new detector rules, new Range features beyond T68/T71, more Q&A beyond the 25 answers, any new endpoint.

**Verdict**: we lose the most points right now on **validation and market evidence the jury can see (no logged interviews, no bottom-up SOM, no price signal)**, and the biggest risk is still the **untested live demo (50%)**.

## 8. Psychology — 4 improvements for the demo and pitch

| Principle | Source | Change | How to check |
|---|---|---|---|
| Authority (only when true) | Cialdini, *Influence* | Cite Microsoft's own RCT for Trap 1: the vendor itself measured the over-trust (V22) | Q&A: does anyone challenge the trap? |
| Identifiable victim | Small, Loewenstein & Slovic 2007 | Open Capita with the person: "one analyst on shift, an alert at 10 minutes, nobody acted for 58 hours" (V36–V37), then the fine | rehearsal: can a listener retell it after 1 minute? |
| Anchoring | Tversky & Kahneman 1974 | On the business slide show the pentest day rate and LLM-audit range first (V55, V57), then our price | ask a mentor if the price feels cheap or expensive |
| Von Restorff | von Restorff 1933 | In the crash-test matrix, one red cell gets the accent colour and is the one we click into | do people look at it first in a 5-second test? |

**Ethics check (publicity test, Thaler & Sunstein)**: Trap 1 says "voluntary simulation, anonymous answers" before it starts, and the reveal says what we built and what was real. We would be fine explaining every nudge to the jury. Keep it that way.

## 9. Competition and how we differ

**The landscape in one line:** AI security testing is being bought by the big platforms (Promptfoo → OpenAI, Lakera → Check Point, Protect AI → Palo Alto, SPLX → Zscaler; V80–V82, competitors table), while independents still raise big rounds (Mindgard, HiddenLayer, Noma; V83). Nobody we found sells a crash test with **SOC ground truth** for triage agents.

| Category | Named players | What they do | Where they stop | FortifAI's difference |
|---|---|---|---|---|
| Generic AI red teaming | Promptfoo (OpenAI), Check Point AI Red Teaming (Lakera), Prisma AIRS (Protect AI), Zscaler (SPLX), Mindgard, HiddenLayer, Giskard, Noma | attack any LLM app: injection, jailbreak, tool misuse, data leaks | no "is this email phishing?" ground truth; no miss / false-alarm / unsafe-auto-close metrics; mostly owned by platform or model vendors; Giskard covers chat agents only (V84) | labelled SOC cases + decision metrics + release gate; independent of any platform |
| Runtime guards | Bitdefender AI Guardian (V74), Check Point AI Agent Security, Noma, HiddenLayer runtime | block bad actions while the agent runs | don't measure if the agent's *decisions* are right | complementary: we measure, they block |
| AI SOC vendors' own evals | CrowdStrike (>98% vs own MDR, V19), Dropzone, Prophet, ReliaQuest (V20) | grade their agent on their data | self-graded, normal days only, no adversarial cases published | outside referee, bad-day cases, same test after every update |
| Benchmarks / research | CyberSOCEval, Simbian, SOCBench, ALERT-BENCH (V25, V70) | compare models on SOC tasks | models not configured agents; one-off | your prompt + model + tools, continuously |
| BAS / email validation | Cymulate, Picus, AttackIQ | send payloads, check the gateway blocks them | don't judge the AI's decision on a reported email | we judge the decision and the auto-close |
| Phishing simulation | KnowBe4, Hoxhunt, Cofense | test employees | weak evidence it works (V43–V45); legal limits (V54) | we test the machine, not people |
| Platform QA | Druid QA Agent (V76) | QA inside one conversational platform | not independent, one platform | vendor-neutral, works on any endpoint |
| Labs | AV-Comparatives, SE Labs, MITRE | independent product tests | no AI SOC agent test found (V24) | the missing lab for AI agents |
| Local adjacent | AISafe Labs (V86), Synorix (V71), pentest firms | web pentest; agent governance; manual tests | not AI-decision testing | partners, not rivals |

**Our edge in one sentence:** the only independent crash test that tells an MSSP, before and after every change, which real attacks its AI agent will close by itself — without touching the MSSP's or its clients' data.

**What is new (and what isn't):**
- New (none found in this search): labelled SOC ground truth + decision metrics + release gate + live canaries + zero-data runner, in one product.
- Not new: prompt-injection testing itself (big vendors do it); say so in Q&A.
- Moat over time: the case library, results history across model versions, and trust from being independent. A strong team can copy the MVP fast (honest risk).

**Answer to "why not Promptfoo / Check Point?":** "Use them to check your agent can't be jailbroken. They don't know whether an email is phishing, so they can't tell you how many real attacks your agent closes by itself. We can, and we're not owned by a model or firewall vendor."


### 9a. Public prices of competitors and free alternatives (B2)

| Product | Public price | What it means for us | Source |
|---|---|---|---|
| PyRIT (Microsoft), garak (NVIDIA) | free, open source (MIT, Apache-2.0) | the free entry point exists; our free tier must match it | V143 |
| Promptfoo | Community free (10k probes/month); Enterprise on quote | same | V143 |
| Lakera Guard (Check Point) | free Community tier; paid on quote | sites disagree on paid prices, do not quote one | V143 |
| Prisma AIRS (Palo Alto) | not public: bought with NGFW credits | big-platform buyers only | V144 |
| Microsoft Sentinel | per GB ingested, region-dependent; tiers save up to 52% | the SIEM bill is per data, not per alert | V144 |
| Dropzone AI (AI SOC analyst) | last public list price **$36,000/year for 4,000 investigations** (~$9 each); now on quote | the agent we test costs ~$36k/year; our gate at €6k–18k/year is 17–50% of that | V142 |
| Prophet Security | not public | — | — |

### 9c. Money flowing into the market, 2025–2026 (B3)

| Who | What | How much | When | Source |
|---|---|---|---|---|
| 7AI | Series A (agentic security operations) | $130M | 2025-12-04 | V136 |
| Torq | Series D at $1.2B valuation (AI SOC) | $140M | 2026-01-11 | V139 |
| Zenity | Series C (security for AI agents) | $125M | 2026-08-03 | V140 |
| Dropzone AI | Series B (AI SOC analyst) | $37M | 2025-07-28 | V137 |
| Prophet Security | Series A (agentic AI SOC) | $30M | 2025-07-29 | V138 |
| SentinelOne ← Prompt Security | acquisition (GenAI security) | ~$250–300M reported, not disclosed | 2025-08-05 | V141 |

Sum of the five rounds: **$462M in 13 months** for AI SOC agents and the security of AI agents. Earlier deals (Promptfoo, Lakera, Protect AI, SPLX, Noma) are in V80–V83. Not checked: Noma's 2025–2026 rounds beyond V83.

### 9b. Microsoft Foundry and the frameworks (D-011)

| | Microsoft Foundry AI Red Teaming Agent | FortifAI |
|---|---|---|
| Built on | PyRIT, Microsoft's open-source red-teaming toolkit, inside Foundry (V92) | our own packs + deterministic detectors |
| Getting started | Azure subscription + Foundry project + Azure AI Evaluation SDK (V92) | change one `base_url`, answer 3 questions |
| Where it runs | some agent risk categories (prohibited actions, sensitive data leakage) are cloud-only (V92) | on the customer's machine, any model |
| Tests | content-safety and agent risk categories, attack strategies from PyRIT | OWASP LLM + Agentic ids, the customer's own "never" rules, SOC ground truth |
| Production | scheduled continuous red-teaming runs (V92) | gateway sees every live request, flags, drift per version |

**Say it this way:** "Foundry is excellent if you already live in Azure and have an AI platform team. FortifAI is for the team of five that shipped a chatbot last month and has nobody to test it." Never claim Foundry is bad or expensive without a source.

**Frameworks are integrations, not rivals:** Microsoft Agent Framework has agent-run, function-calling and chat-client middleware that can inspect and modify inputs and outputs (V93), so a FortifAI middleware is a natural adapter. MLflow traces OpenAI calls with one `autolog()` line and is free and open source (V94), so FortifAI results can land in a team's existing MLflow. Both are roadmap items; tonight we show the gateway.

## 10. Roadmap (D-011)

| When | Product | Proof we want |
|---|---|---|
| **Now (hackathon)** | OpenAI-compatible gateway with OWASP detectors (LLM01, LLM02, LLM05, LLM07, LLM10, ASI01); SOC crash test pack; chatbot pack from 3-question onboarding; release gate with version diff; one-page report | demo works live, 3+ mentor interviews logged |
| **0–3 months** | a FortifAI Python package and a Docker one-liner; GitHub Action release gate; adapters for Microsoft Agent Framework middleware, LangChain and MLflow export; packs for RAG (LLM08) and tool-using agents (ASI02) | 3 design partners: 2 Cluj product teams + 1 MSSP; first paid Team plan |
| **3–6 months** | hosted dashboard (EU region), Slack/Teams alerts, scheduled re-tests after every model update, drift alerts | 20 teams on Free, 5 on Team |
| **6–12 months** | MSSP multi-tenant with white-label reports; community pack library; report sections mapped to NIS2 / DORA evidence (after legal review) | first MSSP licence; public yearly "crash test" of popular models |

## 11. Romania & SOC cost anchors (B4–B5)

### 11a. Romania phishing, fraud losses and human baseline (B4)

- **Surge in Romania (DNSC 2025 Annual Report, V146):** phishing jumped **+70.60%** to **4,975 incidents** in 2025 (36.09% of all incidents — #1 vector); fraud/attempted fraud nearly doubled (**3,937 incidents, +91%**); account compromises jumped **+353%** (1,125).
- **Same sectors as our traps (DNSC 2025, V147):** **88.23%** (3,326) of analysed reports targeted **banking (71.09%)**, **postal and courier (10.80%)**, and **financial market infrastructures (6.34%)** — the exact themes of our demo traps (`P04` banking/billing, `P05` courier parcel fee).
- **Direct financial losses (BNR data via Snoop, V148):** Romanian banks reported **53,672 fraudulent payments** made by manipulated customers in 2025 (double 2024), totalling **285 million lei** (>€53M).
- **Humans miss it too (ARB, V149):** among ~1,200 participants in the Romanian Banking Association quiz (Constanța and Sibiu), only **29%** correctly identified a phishing attempt — which is why teams turn to AI triage in the first place.

### 11b. Cost of the SOC analyst freed vs cost of testing (B5)

| Cost item | Romania (V150) | EU indicative (V151) | Notes |
|---|---|---|---|
| **T1 / Junior SOC analyst (gross/yr)** | ~102k–154k RON (**~€20k–31k** at 5 RON/€) | **€35,000–55,000** | RO net 5,000–7,500 RON/mo; EU excludes employer social taxes and shift premiums |
| **T2 / Mid SOC analyst (gross/yr)** | ~164k–257k RON (**~€33k–51k** at 5 RON/€) | **€55,000–85,000** | RO net 8,000–12,500 RON/mo; Western EU hubs (DE/NL) sit higher (V151) |
| **AI SOC analyst (last public list price, V142)** | — | ~$36,000/yr (~$9/investigation, cap 4,000) | Dropzone AI last public pricing |
| **FortifAI crash test + gate (V115, V117–V118, §5)** | **$0.13** per 252-call run; Team €49/mo · SOC gate **€6k–18k/yr** | same | Agents run at $0.34–0.62 per 1,000 alerts; FortifAI gate is a fraction of one T1/T2 analyst |

- **Why organisations cannot just "hire more humans":** the EU faced an estimated shortage of **299,000** cybersecurity pros in 2024 (**+9% YoY**, V152), with **81%** of surveyed companies calling hiring difficulty a key cyberattack risk (2024 Eurobarometer, V152) and ENISA mapping 12 ECSF profiles to NIS2 obligations (V154). Globally, ISC2 measured a **4.76M** workforce gap in 2024 (+19.1%) and found **25%** of organisations turning to AI and automation in 2025 to mitigate skills shortages (V153). In Romania, DNSC ended 2025 at **17.69% staffing** (188/1,063 posts) and flags incident-response talent scarcity as a top organizational risk (V154).
- **Pitch line:** "Romania lost **285M lei** across **53,672** manipulated bank payments in 2025 (BNR data via Snoop, V148), while the EU is short **299,000** cyber pros (V152) and even one T1–T2 SOC analyst costs **€20k–51k/yr** gross in Romania or **€35k–85k/yr** in the EU (V150–V151). Teams deploy AI agents because they have to — FortifAI spends **$0.13** a run to stop those agents from auto-closing the next attack (V115)."
