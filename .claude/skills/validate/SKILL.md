---
name: validate
description: Find, research and validate the problem a startup or hackathon project should solve, with real sourced data, competitor scan, Mom Test interviews and a scorecard. Use for ideation, choosing an idea, "is this a real problem", market research, finding statistics for the problem slide, or preparing user interviews.
---

# Validate the problem

A good problem is: **painful and frequent**, **one we have ourselves**, **not already well solved** (or we have a clear edge), **buildable by this team before the deadline**, **demoable in 2 minutes**, and it **fits the judging criteria**.

Outputs go to `docs/research/evidence.md` (sections 1–5) and `docs/memory/brief.md` (Problem + Insight). If the repo isn't available, output those sections as text.

## Step 1 — Generate 10–20 candidates

Pull from, in this order:
1. **Our own frustrations**: ask each teammate for 5 things that annoyed them in the last 2 weeks (specific moments, not categories).
2. **The event theme / track** and its sponsors' real problems.
3. **Where people complain**: 1–2 star reviews of existing apps, Reddit/forums/Facebook groups, local news. Complaints with a specific story beat opinions.
4. **"Why now" shifts**: new tech, new regulation, new behavior, new open data.

Write each as: *"[specific person] struggles to [do X] when [situation], so today they [workaround]."*

## Step 2 — Quick kill (2 minutes each)

Drop it if: nobody on the team has it or can reach people who do · we can't show it working in a 2-minute demo · a free, well-loved tool already solves it and we have no edge · it needs data/hardware/partners we can't get in time.

## Step 3 — Idea engine: parallel research on the top 3–5

Research works best with several narrow researchers working at once instead of one generalist. In Claude Code, dispatch **5 parallel subagents** (the Agent tool) with the briefs below. Each one gets the candidate list and returns at most one page with links. In Claude chat, use Research mode with the same briefs one by one.

| Researcher | Brief |
|---|---|
| **Pain miner** | Find real complaints: 1–2 star reviews of existing tools, Reddit and forums, Facebook groups, local news. Return the 10 most specific quotes with links, and how often each pain appears. |
| **Data hunter** | Find 2–4 numbers per candidate for size and pain: official statistics (INS, Eurostat, ENISA, national agencies), academic papers, serious reports. Open every source; return number, what exactly it measures, link, year. |
| **Gap mapper** | List competitors and alternatives, including "do nothing" and the spreadsheet or WhatsApp workaround: what they do, price, and what their users hate. Where is the gap? |
| **Why-now scout** | What changed recently (new tech, regulation, behavior, free APIs or open datasets) that makes this possible or urgent now, and that we can use to build fast? |
| **Jury fit** | Run `patrocle` from the candidates' point of view: which candidate scores best on this rubric, this jury and these sponsors? |

Then a 6th agent, the **devil's advocate**, gets all five reports and argues why each candidate fails. Only candidates that survive go to the scorecard.

**Cross-check with another AI.** If someone has ChatGPT or Gemini, give it the same Data hunter brief in its deep-research mode. Different tools find different sources; a number both find is stronger. Anything only one tool found must be opened and checked by hand.

Evidence rules, no exceptions:
- Record each number in `evidence.md` §1: exactly what it measures, value, source name + link, year, confidence.
- Never stretch a number: if it measures a broader or different group, say so. Never round up. Never invent. Never cite a source you did not open.
- If solid data doesn't exist, say so and propose an interview or survey to get it.

## Step 4 — Scorecard

Fill `evidence.md` §2 (1–5 per column). Show the table, then a 3-line recommendation: winner, runner-up, and the biggest risk of the winner. A 1 in "We have it" or "Buildable" is a veto.

## Step 5 — Mom Test interviews (do these before building)

Generate an interview guide for the winner. Rules to put at the top of the guide:
1. Talk about **their life**, not our idea. Don't mention the idea until the end, if at all.
2. Ask about **specific past events**, not opinions about the future ("tell me about the last time…", not "would you use…").
3. **Listen** more than you talk. Compliments are noise; facts and commitments are signal.

Guide = 6–8 questions such as:
- Tell me about the last time [situation] happened. What did you do?
- What was the hardest part? Why?
- What did it cost you (time, money, nerves)?
- What have you tried to fix it? Why didn't it work?
- How do you handle it today?
- Who else deals with this? Can you introduce me?

Target 5–10 people in 48 h. Log every interview in `evidence.md` §3 right after it. Good signal = they already spend time/money on a workaround, or they commit (try the prototype, intro, pre-order). Bad signal = "cool idea!".

## Step 6 — Decide

The lead decides. Then:
- `decisions.md`: new entry with the choice, why, and the rejected candidates.
- `brief.md`: fill Problem, Insight, and the top 3 numbers (E-ids).
- `plan.md`: mark M1 done; next sprint starts with `brand` + pitch story v0.

## Step 7 — Design the best solution (before building)

1. Write the **job to be done** (Christensen): when [situation], [person] wants to [progress], so they can [outcome].
2. Generate **3 different solutions** (not 3 versions of one). Include one boring one and one ambitious one.
3. Score each 1–5 on: solves the job end to end · clearly better than the workaround on the dimension users care most about (aim for 10× on that one thing, per Thiel) · demoable in 2 minutes · buildable before feature freeze · has a holy-smokes moment · fits the rubric.
4. Pick one. Define the **one flow** (5–7 steps), the **magic moment**, and what is faked/seeded for the demo. Write it into `brief.md` → Solution and MVP scope.
5. Run `psychology` on the flow, then a 5-person paper or clickable-mockup test before coding.
6. Log the decision with the rejected options.
