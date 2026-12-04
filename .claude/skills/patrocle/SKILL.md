---
name: patrocle
description: Patrocle analysis — a very critical analysis of every requirement, rule and scoring criterion of a competition, hackathon, grant, accelerator or graded project, to optimize the project for the maximum number of points. Use whenever a rubric, rules, judging criteria or requirements exist, at kickoff, at feature freeze and before the pitch.
---

# Patrocle analysis — squeeze every point out of the requirements

Points come from the requirements, not from effort. Run this at kickoff, again at feature freeze (M5), and again before the pitch. Output goes to `docs/pitch/story.md` → "The room" and to `docs/memory/brief.md` → "Target". If the repo isn't available, output the same tables as text.

## 1. Collect everything

Rubric and weights · official rules · submission format and deadlines · time limits · eligibility · required deliverables · sponsor and special-prize tracks · the judges (LinkedIn, past talks, what they built) · past winners and what they showed · the organizer's own goals. Save the source documents in `docs/research/raw/`.

## 2. Read every criterion like a lawyer

For each criterion: the exact words used, what full marks would look like versus half marks, and what judges will actually *see* as evidence in the few minutes they have.

## 3. Points table

| Criterion | Weight | Full marks means | Evidence judges will see | Our score now (est.) | Cost to raise | Points per hour |
|---|---|---|---|---|---|---|

## 4. Hidden criteria

What this jury rewards without writing it down: their backgrounds, what past winners had in common, sponsor interests, what impresses non-experts in 3 minutes, and what makes a project easy to *defend* in Q&A.

## 5. Disqualifiers checklist

Deadlines, file formats, length and time limits, mandatory sections, team-size rules, originality rules (is code written before the event allowed?), AI-use rules, public-repo requirements, licenses of anything you reuse. Zero tolerance: one row per rule, checked off before submission.

## 6. Strategy

- Put effort where points per hour is highest. Cut what scores nothing, even if it's cool.
- Make every criterion **visibly** satisfied: use the criterion's own words in the pitch and the deck so a judge can tick the box without thinking.
- Make sure every criterion has a moment in the pitch (the table in `docs/pitch/story.md`). A criterion without a moment is lost points.

## 7. Output

The points table, the top 3 moves, what to stop doing, and a one-line verdict: **where we lose the most points right now.** Add the top 3 moves as tasks in `docs/memory/plan.md` (owner, due, done when).
