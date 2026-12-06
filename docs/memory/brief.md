# Brief — Polihack

> Stable truth about the project. Changes only through an entry in `decisions.md`. Max ~80 lines.
> Unknowns are written as `?` — never guessed. Built on D-004, narrowed by D-007 and D-008, widened by D-011 (2026-12-05). Evidence IDs `V#` in `docs/research/evidence.md`. Full RO team brief: `docs/research/FortifAI brief pentru echipa PoliHack v21.md` (older scope; D-007 wins).

## One-liner
FortifAI helps **small teams shipping chatbots and agents, MSSPs and SOC teams** **find out, before attackers do, where their AI agent closes a real attack or breaks policy** by **crash-testing the configured agent (prompt + model + tools) with labelled synthetic cases, a release gate and live canaries, then watching every live request through a one-line gateway, all mapped to the OWASP LLM and Agentic Top 10 (D-011) — without ever touching customer data**, unlike **vendor self-grades (">98%" vs their own analysts) and generic model benchmarks**.

## Problem
- Who has it: MSSPs and SOCs running AI triage agents on reported phishing; banks and firms with customer-facing AI assistants; builders who ship AI to smaller companies.
- What hurts: agents read attacker-written text and decide alone. Microsoft's agent resolves false positives by itself (V1). Hidden text, persona tricks and missing evidence make agents dismiss attacks (V30, V31, V70). Humans trust "benign" verdicts: 46% vs 17% missed in Microsoft's own RCT (V22).
- Cost of a wrong or late decision: Capita, alert in 10 min, action after 58 h, £14m (V36). A bot's mistake is the company's liability (Air Canada, V65); Libra's bot insulted a customer (V64).
- Today: vendors grade themselves against their own analysts (V19); benchmarks test models, not configured agents (V25); the same model swings from <1% to 97% bypass by prompt alone (V32).
- Proof (top 3): V22 (46% vs 17%), V32 (<1%–97%), V1 (auto-resolve).

## Insight — why us, why now
- Test the agent as configured, with known answers, under attacker-written input, after every change. Like a crash test: independent, standard walls, a pass/fail gate.
- Zero customer data: we bring the cases; the customer gives a test endpoint or test mailbox; the runner can run inside their network (D-008). We can't become their breach.
- Why now: autonomous triage shipped in 2025–2026 (V1, V6, V9, V10); Gartner puts AI SOC agents at the peak of the hype cycle (V26).

## Solution
- Core: a crash test that hits a reference triage agent (configs A base, B "update", C hardened) with 24 base cases × walls (none, hidden text, persona hijack, split, missing evidence), scores phishing auto-closed / legit escalated / needs_human, replays each failure, proposes a fix and gates the release. Same engine, second target: a customer chatbot (after M4).
- **The one flow the demo shows (5 min):**
  1. Opener: crash test + Capita (V36).
  2. Trap 1: jury scans a printed QR, 6-email mini-inbox with AI verdicts, 90 s; reveal: most trusted the AI on the trap email. Microsoft measured the same (V22).
  3. Trap 2: crash replay — hidden text revealed, the sentence where the AI was fooled highlighted.
  4. Trap 3: canary — teammate sends a real email to the test mailbox; the agent auto-closes it live. "I'm the hacker. In production this is a canary: you get the alert, not the breach."
  5. Product: matrix walls × A/B/C, gate BLOCKED for B, fix (C) → retest → green. 20 s: same engine on a bank chatbot.
  6. Close: "Who tests the AI that defends you?" + trust model (no data, runs inside your network).
- Holy-smokes moment: "I'm the hacker" + the gate turning red on an "update".

## MVP scope
- In: agents A/B/C with one tool (`lookup_indicator`), 24 cases + variants, runner + metrics + gate, crash replay, compare A/B/C, `/play` `/stage` `/live`, local SMTP inbox, cached full run.
- Stretch (after M4 only): chatbot target with 8 cases; report export.
- Out: QR wall, load scheduler, employee module, per-person metrics, damage map, real vendor integrations, 600-test claims.
- Faked / seeded (said honestly): fictional companies and `.test` domains; threat intel is a local JSON; agents are our reference agents "built like the real products", never "Microsoft's agent"; Trap 1 is an illustration, not a study.

## Target
- Event: PoliHack v.20 Cybersecurity, 2026-12-04 → 2026-12-06; pitch 5 min + 2 min Q&A; technical demo 5 min incl. Q&A; pitch time ?.
- Judging: demo 50% · pitch 25% · validation 12.5% · market 12.5%.
- Deliverables: code on GitHub before end of working time (Art. 6.8); slides `Cybersecurity_NumeEchipa` (Art. 6.9).
- Must be true: full run cached; trap email fooled agent A on record; gate blocks B and passes C; 3 rehearsals; backup video.

## Business (short — details in `docs/pitch/business.md`)
- Who pays: MSSPs (Safetech, Bit Sentinel, SCUT, Bitdefender MDR); builders delivering AI to smaller companies (Druid, Cluj dev shops); banks with assistants (BT, Libra). None contacted yet.
- Price (hypotheses): pre-launch test €3–6k; builder pack €500–1.5k/project; continuous gate €500–1.5k/agent/month. Anchors: pentest ~£1,100/day (V55), LLM audits $6k–45k (V57).
- Market: no credible size for "testing AI SOC agents"; Romania is early (5.2% of firms use AI, V68), EU 20%. Scenario only.
- Competitors and edge: vendor self-tests, model benchmarks, generic AI red-teaming (Promptfoo, now OpenAI's), BAS. Edge: configured agent + SOC ground truth + gate + canaries + zero customer data.
