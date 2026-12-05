# Business — VIGIL (Polihack v20)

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

| Field | Attacker controls? | Read by real agents | VIGIL wall |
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
| "You become a new way in." | The runner can run **inside your network** (one container, signed offline test pack). No production access, no write rights, keys stay in your vault, rotated after the test. A breach of VIGIL leaks test cases, not your data. Third-party breaches doubled to 30% (V69); we are built not to be one. |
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

**Recommended:** "VIGIL is the independent crash test for AI security agents — run it before you let them close alerts on their own, and after every update."
Sub-line for the slide: "Their 98% is graded against their own analysts on a normal day. We test the bad day."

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

## 5. Offer (exact, hypotheses)

| Product | What the customer gets | Price (hypothesis) | Anchor |
|---|---|---|---|
| Free public crash test of popular models | yearly report, method public | free | AV-Comparatives publishes its results for free (V63) |
| Pre-deployment crash test | 1 agent, 4 walls, known-answer set, replay report, fix list, retest | €3,000–6,000 one-off | 3–5 pentest days at ~£1,100/day (V55); LLM audits $6k–45k (V57) |
| Continuous gate (CI) | re-run on every model/prompt change, pass/fail, history | €500–1,500 per agent per month | PTaaS for one web app $1,275/month (V61) |
| MSSP licence | gate for all client tenants, white-label report for clients | per-tenant, to discover | none found |
| Builder pack (ICP 3) | pre-launch test of one chatbot or agent, white-label report | €500–1,500 per project (hypothesis) | below one pentest day × 2 (V55) |

Design partners: the first 2–3 MSSPs get it free in exchange for feedback and a quote we can use (with permission).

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

## 8. Psychology — 4 improvements for the demo and pitch

| Principle | Source | Change | How to check |
|---|---|---|---|
| Authority (only when true) | Cialdini, *Influence* | Cite Microsoft's own RCT for Trap 1: the vendor itself measured the over-trust (V22) | Q&A: does anyone challenge the trap? |
| Identifiable victim | Small, Loewenstein & Slovic 2007 | Open Capita with the person: "one analyst on shift, an alert at 10 minutes, nobody acted for 58 hours" (V36–V37), then the fine | rehearsal: can a listener retell it after 1 minute? |
| Anchoring | Tversky & Kahneman 1974 | On the business slide show the pentest day rate and LLM-audit range first (V55, V57), then our price | ask a mentor if the price feels cheap or expensive |
| Von Restorff | von Restorff 1933 | In the crash-test matrix, one red cell gets the accent colour and is the one we click into | do people look at it first in a 5-second test? |

**Ethics check (publicity test, Thaler & Sunstein)**: Trap 1 says "voluntary simulation, anonymous answers" before it starts, and the reveal says what we built and what was real. We would be fine explaining every nudge to the jury. Keep it that way.
