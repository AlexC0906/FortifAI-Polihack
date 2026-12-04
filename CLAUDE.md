@AGENTS.md

## Claude Code only

- Team skills in `.claude/skills/` load automatically. Call them as `/kickoff`, `/validate`, `/brand`, `/ship`, `/pitch`, `/post`, `/sync`, `/patrocle`, `/psychology`, `/audit`.
- Before merging anything that touches login, data or APIs, run `/security-review` (built into Claude Code).
- Ponytail is on by default (full mode) for code. Switch with `/ponytail lite` or `/ponytail off` when a task needs a fuller build.
- Personal notes and preferences go in `CLAUDE.local.md` (gitignored), never in `docs/memory/`.
- Use plan mode for any task that touches more than 3 files.
