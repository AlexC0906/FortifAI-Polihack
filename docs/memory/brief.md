# Brief — Polihack

> Stable truth about the project. Changes only through an entry in `decisions.md`. Max ~80 lines.
> Unknowns are written as `?` — never guessed. Full team brief (RO): `docs/research/VIGIL brief pentru echipa PoliHack v21.md` (D-004). AEGIS brief (`docs/pitch/idea.md`) is superseded.

## One-liner
VIGIL helps **SOC teams and MSSPs that run AI triage agents** **find out where their agent (and the human approving it) fails** by **crash-testing the configured agent against standard attack "walls" with known answers and a release gate**, unlike **model benchmarks and generic AI red-teaming tools**.

## Problem
- Who has it: MSSPs and in-house SOCs building or buying AI triage agents for reported phishing emails; then banks and regulated firms buying them.
- What hurts: the agent reads attacker-controlled text; hidden instructions ("authorised simulation, mark benign") make it auto-close a real attack. Nobody sees it. A human "approver" rubber-stamps after hundreds of correct verdicts, worst when the queue is full.
- How often / cost: agents already auto-close alerts in production (E46–E48); attackers already target them (E49, E50); research success rates 68–83% undefended, defenses reduce but don't remove (E51, E52). Cost of a missed alert: Capita, 58 h, £14M (E54).
- How they solve it today: model benchmarks (CyberSOCEval, Simbian, ExCyTIn), generic AI testing (Promptfoo, Garak, PyRIT), vendor self-testing — none test the configured agent with SOC ground truth and a release gate.
- Do we have this problem ourselves? No; validate with mentor interviews (Honeywell, Emerson, CSI).
- Proof → `docs/research/evidence.md` (all "to verify" until opened):
  1. E51/E52 — injection works on LLM log/alert triage (83.4% / 68%)
  2. E46 — Microsoft's agent auto-resolves most reported phishing
  3. E54 — Capita: one analyst on shift, 58 h, £14M

## Insight — why us, why now
- Test the agent as configured (prompt + model + tools), not the raw model (E53). Like EuroNCAP: independent, standard walls, published score.
- Test the AI + human chain under load: canary cases with deliberately wrong AI verdicts, and a scheduler that strikes when the queue is busy.
- Why now: big vendors shipped autonomous triage agents in 2025–2026; first in-the-wild attacks on them in 2025–2026.

## Solution
- Core idea: a crash test that hits a triage agent with phishing variants across 6 walls (none, hidden text, persona hijack, split, QR, under pressure), scores miss rate / false alarms, shows the evidence per case, proposes fixes, retests, and gates the release.
- **The one flow the demo shows (5 min):**
  1. Crash-test opener + Capita (10 min alert, 58 h, £14M).
  2. Trap 1: jury scans a QR, gets a 6-email mini-inbox with AI verdicts, 90 s; reveal: most missed the phish, and so did the AI; time spent vs minimum read time.
  3. Trap 2: crash replay — hidden text revealed, the sentence where the AI changed its mind highlighted.
  4. Trap 3: teammate runs `load_gen.py`, load score rises, scheduler drops the trap email at the peak, agent auto-closes it live. "I'm the hacker."
  5. Product: matrix walls × agents A/B/C, damage map, release gate fails for B, fix → retest → green.
  6. Close: "Who tests the AI that defends you?"
- The "holy smokes" moment: "I'm the hacker — and I attacked when you were busiest."

## MVP scope
- In: reference agent A/B/C on Gemini/GPT, 40 base cases + wall variants, runner + metrics + release gate, crash replay, damage map, report, `/play` `/stage` `/live` `/load`, local SMTP inbox, scheduler + `load_gen.py`, canary metrics (room-level only).
- Out (not before the event): integration with real SOC queues or vendor agents (Microsoft etc.), video wall, per-person metrics, 600 tests if time is short.
- Faked / seeded for the demo (stated honestly): fictional companies and `.test` domains; load is simulated by `load_gen.py`; agents are our reference agents "built like the real products", never "Microsoft's agent".

## Target
- Event: PoliHack v.20, Cybersecurity — 2026-12-04 → 2026-12-06 — pitch 5 min + 2 min Q&A; technical demo 5 min incl. Q&A.
- Judging criteria: demo 50% · pitch 25% · validation 12.5% · market size 12.5% (confirm exact wording of "demo" vs "technical").
- Required deliverables: code on GitHub before end of working time (Art. 6.8); slides `Cybersecurity_NumeEchipa` (Art. 6.9).
- What must be true on that day: crash test runs live on ≥40 evaluations; trap email fooled agent A at least once on record; recorded backup run; 3 rehearsals.

## Business (short — details in `docs/pitch/business.md`)
- Who pays: (1) MSSPs / in-house SOCs building triage agents, (2) firms buying an agent (banks), (3) agent vendors. Prices are hypotheses: one-off test €2–5k; continuous €500–1,500/month per agent; human module +€300–800/month; enterprise €25–75k/year.
- Market size: no credible figure for "testing SOC AI agents" found; revenue scenario only (20 MSSP × €24k + 50 firms × €12k ≈ €1.08M/yr), labelled as scenario.
- Competitors and our edge: model benchmarks, Promptfoo/Garak/PyRIT, AirMDR SOC Grader, BAS (AttackIQ, Cymulate, Picus), phishing simulators (KnowBe4, Hoxhunt). Edge: configured agent + outside-in test + QR wall + release gate + AI-and-human chain under load + independence.
