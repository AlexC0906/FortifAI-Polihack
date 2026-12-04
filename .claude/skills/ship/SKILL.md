---
name: ship
description: Take one task from docs/memory/plan.md and ship it — branch, short plan, implement, verify, commit, update memory. Use whenever writing or changing code in this project, for "do my task", "implement T12", "fix this bug", or "what should I work on".
---

# Ship one task

## Step 1 — Pick

- Read `docs/memory/now.md` and `docs/memory/plan.md`. Take the highest-priority task owned by the current person (ask who they are if unclear). If they ask "what should I do", suggest that task.
- If the task has no owner, due date or "done when", stop and fix that row first.
- Set its status to `doing`.

## Step 2 — Understand before touching code

- Read the code the task touches and any related entry in `decisions.md`.
- Restate in 2–3 lines: what changes, why it matters for the demo flow, how we'll know it works (= "done when").
- **Demo-first check:** does this make the demo flow better? If not, and we're before the event, say so and suggest moving it to the backlog.

## Step 3 — Branch and plan

- Branch: `feat/T<id>-short-name` (or `fix/…`). Never commit straight to `main` unless the team rules in `team.md` allow it.
- Small task (< ~1 h): a 3–5 bullet plan in the chat.
- Bigger task: a written plan with steps and files (use `superpowers:writing-plans` if installed), approved by the owner before coding.

## Step 4 — Build

- Smallest version that satisfies "done when". No extra features, no speculative abstractions. The **ponytail** plugin enforces this; follow it, and mark known limits with its `shortcut:` comment.
- Short does not mean clever: no one-liners that need decoding. The owner must be able to read it.
- Follow existing patterns and the stack in `AGENTS.md` §7. Colors, fonts, spacing only from `docs/memory/brand.md`.
- Anything faked for the demo (seeded data, hardcoded responses) is marked in code with `// DEMO:` and listed in `brief.md` → "Faked / seeded". Never let it be presented as real.
- No secrets in code. Keys in `.env` (gitignored); add the name to `.env.example`.

## Step 5 — Verify (evidence, not "should work")

- Run it. Run tests/lint/typecheck if they exist (`AGENTS.md` §7).
- UI: open it, walk the flow, check the states (empty, loading, error), check on a phone-sized screen.
- Show the proof: command output, screenshot, or the exact steps you ran.
- For bugs: reproduce first, find the root cause, then fix (use `superpowers:systematic-debugging` if installed).

## Step 6 — Owner understands it

AI wrote most of the code, so the owner must be able to explain it at the pitch Q&A. End with a 5-line explanation: what changed, which files, the key function and its inputs/outputs, how it connects to the rest. Offer to quiz them if they want.

## Step 6b — Security check

If the task touched login, permissions, data, APIs, uploads or secrets: run `/security-review` on the branch and fix critical or high findings before merging. Never commit keys.

## Step 7 — Commit and close

- Commits: `feat: …` `fix: …` `design: …` `docs: …` `chore: …` — present tense, ≤ 72 chars, mention the task ID.
- Push and open a PR (or merge, per team rules). Give the exact commands for the person's terminal.
- `plan.md`: status → `review` or `done`. `now.md`: update the "In progress" / "Done since last sync" lines. New decision → `decisions.md`.
- Delete scratch files. Nothing new in the root.
