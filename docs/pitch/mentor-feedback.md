# Mentor feedback → what we built (PoliHack v20, 2026-12-05)

Purpose: one place for the validation the mentors gave us, for the pitch (slide "Validation", `story.md` 3:10–3:40) and for the jury Q&A.
Rule (truth rule, `AGENTS.md` §3): these are **paraphrases of conversations Alex and the team had**, not verbatim quotes. A name, a company or a quote goes on a slide **only after the mentor says yes** (T78). Until then the slide says "a SOC mentor", "a Bitdefender mentor". Nothing here is a purchase promise.

## 1. What each mentor said, and what changed because of it

| # | When | Who (role as we know it) | What they told us (paraphrase) | What we did | Where it lives |
|---|---|---|---|---|---|
| M1 | 2026-12-05, morning | Bitdefender mentor | AI agents are already used on security alerts at companies like theirs | Chose AI triage agents as the thing we test (idea FortifAI) | D-004, brief; `evidence.md` §3 |
| M2 | 2026-12-05, morning (given to all teams) | Mentor, general advice | Look at NIS2, DORA (financial sector) and badly secured control systems in renewable energy; take an open-source project and harden it | Used as input only. Compared the ideas, kept NIS2 art. 21(2)(f) and DORA art. 24 as the **compliance reason to buy** a test, not as the product | `business.md` §4, V49–V50 |
| M3 | 2026-12-05, morning | Mentor | Use NIST CSF 2.0, other NIST cyber frameworks and OWASP as the common language | Every finding is tagged with **OWASP LLM Top 10 2025** and **Agentic Top 10 2026** ids; NIST CSF 2.0 / Cyber AI Profile used for the report language | D-011; V89, V90 |
| M4 | 2026-12-05, ~17:40 | Mentor (company not logged) | Make it plug-and-play in the team's flow; give reports and a dashboard; intercept requests; give statistics, model drift and version differences; start from OWASP; show how we differ from Microsoft Foundry on onboarding, cost and custom tests | Widened FortifAI to **Test + Gate + Watch**: gateway between app and model (one `base_url` line), version diff and drift, one-page report, 3-question onboarding for custom packs. Foundry named as the reference competitor | **D-011**; `docs/tasks/README.md` §0; V92 |
| M5 | 2026-12-05, afternoon | Mentor | Be proactive. Name real companies. Do not depend on a customer giving you their logs. Do not become a new security risk for the customer. Look at other LLMs too, like support chatbots. Smaller companies mostly buy agents from a builder or an MSSP, they rarely build them | **Zero customer data** model (we bring labelled synthetic cases, customer gives a test endpoint), runner can run inside the customer network, scheduled **canary** emails, chatbot as second target (the support bot of the fictional Acme Bank), customers reached through MSSPs and builders | **D-008**; `business.md` §2b, §3b, §4 |
| M6 | 2026-12-05, ~19:30 | Mentor from Emerson (role not logged) | About 50,000 alerts a day at his company, nobody can read them all. Critical and high go to people, medium and low to classifiers, so medium can quietly get worse after an update. The jury looks at security principles, best practices, feasibility, future-proofing and a clean project. Asked for least privilege and security by design | Framed the problem as **the tier nobody watches**; built a gate that blocks a release that got worse; wrote the security-by-design table (least privilege, fail-safe, complete mediation, defense in depth, data minimisation) and a STRIDE model of FortifAI itself | **D-013**; `docs/tasks/security-by-design.md` |
| M7 | 2026-12-05 night | Mentors (same group) | Harder, more realistic scenarios taken from real company incidents, not only emails; interposition (stop the action before it runs); OWASP mapping | **FortifAI Range**: 27 scenarios copied from real incidents (ForcedLeak, EchoLeak, GitHub MCP, MGM helpdesk, Air Canada…), adaptive attacker, deterministic oracles, FortifAI Guard at the action layer | **D-018**; `docs/tasks/cyber-range.md` |

Not logged yet: Honeywell and CSI mentors (no feedback written down). If Coleg 4 talked to them, add rows M8 and M9 here.

## 2. The four sentences for the validation slide

Safe to say now, without names:
1. "Mentors from the SOC and OT side confirmed that AI agents already handle security alerts." (M1, M6)
2. "At one large company, about 50,000 alerts a day mean people only read critical and high, and a classifier handles the rest. That is the tier FortifAI tests." (M6, number only after permission, see §3)
3. "Three rounds of mentor feedback changed the product: Test + Gate + Watch, zero customer data, and real-incident scenarios." (M4, M5, M7, decisions D-011, D-008, D-018)
4. "Every mentor request is a decision in our repo with a date, so you can check it." (public repo, `decisions.md`)

## 3. What is still missing (honest)

| Gap | Why it matters | Owner | Task |
|---|---|---|---|
| No written **permission** to name a mentor, a company or quote them | Without it the slide stays anonymous | Coleg 4 | T78 |
| The **money question** was never answered ("who signed the last purchase of a SOC/AI tool, roughly what did it cost, would you give a test endpoint, not data?") | Market score (12.5%) has no price signal from a real person | Coleg 4 | T78 |
| Exact roles and companies of M2–M5 are not in the repo | We cannot say "a Bitdefender mentor" for M4 or M5 unless that is true | Alex | ask once, write in §1 |
| The ~50,000 alerts/day figure is one person's statement | Say "one mentor said", never present it as a statistic. The public numbers to put next to it are V100 and V101 | Alex | `story.md` row 6 |

## 4. Likely jury questions about the mentors

- "Did a real security person look at this?" → yes, mentors at the event gave feedback in at least three rounds; here is what changed (§1).
- "Would anyone pay?" → we do not have a price signal yet. We say so, and show the anchors (V55, V57, V61) and the next step: a free pilot with one MSSP.
- "Is the 50,000 number yours?" → it is one mentor's experience at his company, not a measured statistic. Public studies point the same way (V100, V101).
