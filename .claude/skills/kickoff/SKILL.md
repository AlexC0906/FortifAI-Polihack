---
name: kickoff
description: Start a new startup, hackathon or team project in this kit, or onboard a new teammate. Fills team roles, the brief draft, a plan built backwards from the deadline and the first sprint. Use when someone says kickoff, new project, we're starting, set up the team, or onboard.
---

# Kickoff

Goal: in one session, go from "we have an event/idea" to "everyone knows what they do, by when, and why".

If the repo is not available (e.g. a chat), run the same steps and output the finished file contents for `docs/memory/` so the lead can paste them.

## Step 1 — Ask once, in one batch (max 8 questions)

1. Event, date, pitch length, live demo or video?
2. Judging criteria / rubric (paste it — it drives everything).
3. Required deliverables (deck, demo, video, business plan, repo, report)?
4. Team: names, strengths, hours per week each, who is lead?
5. Theme or constraints? Do we already have a problem, or do we run `validate`?
6. Tech preferences / things we already know how to build?
7. Brand ideas (name, vibe) — or later in `brand`?
8. Anything already decided?

Do not ask what you can infer. Mark unknowns `?` in the files instead of blocking.

## Step 1a — Choose the pipeline

Propose which steps this project needs, with one reason each, and let the lead confirm. Typical: a competition needs `patrocle` and `pitch`; a personal tool or a uni project may skip `pitch` and `post`; anything with real users needs `audit`. Write the confirmed list into `AGENTS.md` §7. Agents only suggest steps that are on.

## Step 1b — Patrocle

If the event has a rubric, rules or judges, run the `patrocle` skill now. Its points table decides the plan below: milestones and first tasks go where the points are.

## Step 2 — Roles → `docs/memory/team.md`

- Give each person one **heavy** and one **light** role, matched to strengths and hours.
- Cover all six areas: Product & Pitch · Tech lead · Build · Design & Brand · Research & Numbers · Growth & Social. Small team → combine, never leave an area without an owner.
- Exactly one person has the final call per area. The lead usually owns Product & Pitch.

## Step 3 — Plan backwards from the deadline → `docs/memory/plan.md`

Start at the event date (D) and walk back. Default split of the available time:

| Phase | Share | Milestones |
|---|---|---|
| Problem (`validate`) | ~15% | M1 problem locked |
| Define + design (`brand`) | ~15% | M2 demo script + scope frozen, M3 core screens |
| Build (`ship`) | ~45% | M4 flow works end to end, M5 feature freeze |
| Pitch + polish (`pitch`) | ~25% | M6 deck freeze, rehearsals, M7 event |

Fixed rules, whatever the length:
- Feature freeze is at least 2 days before the event (2–4 hours for a 24–48 h hackathon).
- The pitch story draft (v0) is written at M2, **before** building — we build what the demo needs.
- 3 full rehearsals and a recorded backup demo video before the event.

Hackathon (≤ 48 h): plan in hours, same order. Long project: sprints of the length in `team.md` (e.g. 3–4 days, ending on sync days).

## Step 4 — First sprint

- 5–15 tasks, each: one owner, a real due date, a "done when" someone else can check.
- Task size: ≤ 1 day of work (≤ 3 h in a hackathon). Bigger → split.
- Everyone has at least one task starting today.

## Step 5 — Fill the rest

- `docs/memory/brief.md`: everything known; unknowns stay `?`.
- `docs/memory/decisions.md`: D-002 roles, D-003 stack (if decided), D-004 event target.
- `AGENTS.md` §7: event, stack, run/test commands.
- `docs/memory/now.md`: rewrite with phase, sprint goal, next 3 moves.
- `docs/social/posts.md`: one calendar row per milestone (M1, M3, M4, M7) with an owner.

## Step 5b — Pre-mortem (10 minutes, whole team)

"It's the day after the event and we lost. Why?" Everyone writes reasons silently for 3 minutes, then share. Turn the top 5 into tasks or rules in `plan.md`/`team.md` (Gary Klein's pre-mortem).

## Step 6 — Team message

Output a short message for the team chat (in the team's language), max ~15 lines:
- One line: what we're building and for which event/date.
- Per person: role + first task + due date.
- Next sync date.
- "Your agent: open the repo, it reads AGENTS.md. Start with your task in docs/memory/plan.md."

## Hackathon mode (24–48 h)

**The evening before** (organization only, no product code unless the rules allow it):
1. Create the repo from the kit, add everyone, accept the plugin prompt on every laptop, test `claude` logs in with each person's subscription.
2. Fill `team.md` (roles), `AGENTS.md` §7 (stack you all know), and an hour-by-hour plan in `plan.md`.
3. Run `patrocle` on everything public: rules, rubric, judges, sponsors, past winners. Check whether code written before the event is allowed.
4. Pre-research the domain (if known) into `docs/research/raw/`: a bank of problems and sourced numbers to pick from when the theme drops.
5. Prepare: pitch deck skeleton in the brand-neutral style, accounts (GitHub, Supabase, Netlify, Expo), chargers, HDMI/USB-C adapters, a phone for the demo.

**When the theme is announced:**
| Time | What |
|---|---|
| 0:00–0:20 | Read the brief twice. Refresh `patrocle` with the theme's own words. |
| 0:20–1:30 | `validate` with the idea engine (5 parallel researchers + devil's advocate). Talk to 3–5 people on site (organizers, mentors, other teams) Mom-Test style. |
| 1:30–2:00 | Decide. One flow, the holy-smokes moment, pitch story v0. Roles confirmed. |
| 2:00 → freeze | `ship` in 2–3 h tasks. `sync` every ~6 h. Mentors: show progress early and ask what judges will look for. |
| freeze → end | Feature freeze at ~75% of the time. Then `audit` (quick mode), deck, backup video, 3 rehearsals, submission checklist. |

Sleep in shifts if it's 48 h; a tired pitcher loses more points than a missing feature.

## Onboarding a teammate (mid-project)

1. Add them to `team.md` (roles agreed with the lead) and log the decision.
2. Give them a 10-line briefing from `now.md` + `brief.md`: what, why, where we are, their first task.
3. Tell them: clone, open in their agent, it will read `AGENTS.md`; use `ship` for tasks and `sync` at session end.
