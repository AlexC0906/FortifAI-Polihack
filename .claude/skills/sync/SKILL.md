---
name: sync
description: Keep the shared project memory accurate and the team aligned. Use at the end of every work session, after every team meeting, for "update memory", "sprint report", "where are we", "plan the next sprint", or "clean up the project".
---

# Sync

Two modes. Pick by context: one person finishing work → **Session end**. Lead after a meeting or asking for status → **Team sync**.

## Mode A — Session end (any teammate, ~2 minutes)

1. `plan.md`: update the status of every task you touched. New tasks found → backlog rows with owner, due, done-when.
2. `now.md`: rewrite only your lines in "In progress" and "Done since last sync"; add blockers.
3. `decisions.md`: add any decision made in this session.
4. Hygiene: no new files in root or `docs/memory/`, no `-final`/`-v2` names, scratch files deleted.
5. Tell the person in 3 lines what you changed in memory.

## Mode B — Team sync (lead, after each meeting)

1. **Collect**: `plan.md`, `now.md`, git log since the last sync (`git log --since=<last sync date> --oneline --all`), meeting notes if given.
2. **Per person**: done · doing · blocked · next (with task IDs and dates).
3. **Health**:
   - Sprint: tasks done vs planned.
   - Deadline: compare progress with the milestones. On track / at risk / late — and what to cut if at risk (cut scope, never the rehearsals).
   - Red flags: tasks `doing` for > 3 days, tasks without owner/date, someone with no task, blocked items with no helper.
4. **Next sprint** (if the sprint ends today): propose tasks with owner, due, done-when; each person gets work matching their roles in `team.md`. Lead approves.
5. **Write**:
   - `plan.md`: statuses updated; finished sprint rows → "Done"; older done rows deleted.
   - `now.md`: fully rewritten, ≤ 40 lines, "Last update" line with date and name.
   - `decisions.md`: decisions taken in the meeting.
6. **Team message** (team's language, ≤ 15 lines): sprint result in one line, per person next task + due date, top risk, next sync date.

## Mode C — Retro (after every event, pitch or milestone, 20 minutes)

1. **Points**: Patrocle table, expected vs actual score per criterion (and the judges' comments, word for word if available).
2. **Audience**: what moved them, where they got lost, which questions came up (add new ones to the murder board in `docs/pitch/story.md`).
3. **Keep / stop / try**: max 3 each, from everyone.
4. Write the result as one decision in `decisions.md` and the actions in `plan.md`. Personal lessons for the lead go to his own `alex` skill (only with his yes).

## Hygiene check (run in both modes when asked to "clean up")

- Root contains only `AGENTS.md`, `CLAUDE.md`, `README.md`, `.gitignore` and the kit folders.
- `docs/memory/` contains exactly the six files; `now.md` ≤ 40 lines; `brief.md` ≤ ~80 lines.
- Files outside the map → propose where each belongs (or `docs/archive/`). Ask before deleting or moving anything.
- Every public number in `docs/pitch/` and `docs/social/` has an `E#` in `docs/research/evidence.md`.
