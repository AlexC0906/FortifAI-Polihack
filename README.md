# Polihack

> **One sentence:** _what it does, for whom, unlike what._

<!-- Replace with a 10–20 second GIF or screenshot of the one flow. Judges often open the repo before or after the pitch. -->
![demo](docs/design/screens/demo.gif)

## Why it matters
- _The problem in one line, with one sourced number (see `docs/research/evidence.md`)._

## What makes it different
- _The technical highlight in one or two lines._

## Run it

```
(filled at kickoff — same commands as AGENTS.md §7)
```

## Team
_Name — role_ · see `docs/memory/team.md`

## Repository
- `src/` — all code
- `docs/` — research, design, pitch, social and the team's shared memory (`docs/memory/now.md` = current status)
- `AGENTS.md` — the rules every AI agent and teammate follows

## First-time setup (each teammate, once)

1. Clone the repo, open the folder in Claude Code, and choose **trust** when it asks.
2. Accept the prompt to install the team plugins (superpowers, ponytail, taste-skill).
3. No prompt? Run these one at a time inside Claude Code:
   ```
   /plugin install superpowers@claude-plugins-official
   /plugin marketplace add DietrichGebert/ponytail
   /plugin install ponytail@ponytail
   /plugin marketplace add Leonxlnx/taste-skill
   /plugin install taste-skill@taste-skill
   ```
   Then start a new session. Ponytail needs Node.js on PATH; taste-skill needs Node 22+ and Chrome/Edge for its checker.
4. Run `/status` and check it shows your claude.ai account. If an `ANTHROPIC_API_KEY` environment variable is set on your machine, remove it: Claude Code can use that key, billed per use, instead of your subscription.
