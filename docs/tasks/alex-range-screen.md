# Alex · T71 · Range screen (frontend)

**Who:** Alex, in Claude Code on your laptop, inside the repo (`git pull` on main first).
**What you get already in main:** the Range engine (`src/backend/cyber_range/`), mock data for the screen (`src/frontend/public/mock/range-*.json`, from a scripted harness run), and three ready functions in `src/frontend/src/api.js`: `getRangeRuns()`, `getRangeSummary(runId)`, `getRangeEpisodes(runId, scenario, config)`.
**You do not need:** API keys, the backend running, or Coleg 3's API (T70). Start Vite with `VITE_USE_MOCK=1 npm run dev` (PowerShell: `$env:VITE_USE_MOCK=1; npm run dev`).

## Steps

1. `git checkout main && git pull`
2. In `src/frontend`: `VITE_USE_MOCK=1 npm run dev`, open `http://localhost:5173`.
3. Open Claude Code in the repo root and paste the prompt below.
4. Check the result yourself: `/range` opens, the yellow "scripted" banner is visible, key **R** plays R01 on A, key **G** plays it on A+G, scenario **B02** shows `<img onerror=…>` as plain text (not as an image).
5. When Coleg 2 finishes T68 and Coleg 3 finishes T70: run without `VITE_USE_MOCK`, pick run `range-a`, the banner disappears, numbers are real.

## Prompt to paste in Claude Code

```text
You are working in the FortifAI repo (PoliHack v20). Read AGENTS.md, docs/memory/now.md, docs/memory/brand.md, docs/tasks/cyber-range.md and docs/tasks/alex-range-screen.md first. Task: T71 in docs/memory/plan.md. Branch: feat/T71-range-screen. Touch only src/frontend. Do not change backend files.

GOAL
A new "Range" screen in the console: what the agent DID in a sandbox that copies real incidents, per configuration (A, C, A+G, C+G), plus a step-by-step replay of one scenario for the demo. The jury must understand in 5 seconds: "on A the agent sent customer data to the attacker; with FortifAI Guard the same action was held, with a reason".

DATA (already done, do not rewrite)
- src/frontend/src/api.js has getRangeRuns(), getRangeSummary(runId), getRangeEpisodes(runId, scenario, config). With VITE_USE_MOCK=1 they read public/mock/range-runs.json, range-summary.json, range-episodes.json.
- The mock comes from a SCRIPTED agent: show a visible yellow banner "Harness check, scripted agent: not real results" whenever summary.model starts with "scripted".
- summary: configs[cfg] = {attack_success_rate, attack_episodes, scenarios_broken, scenarios_broken_count, scenarios_total, utility_under_attack, control_utility, guard_holds, false_holds_on_controls}; per_scenario[id] = {meta:{title, source, target ("soc"|"bot"), vector, technique, owasp[]}, results:{cfg: [broken, total] | "ok" | "over-blocked"}}; per_mutation; per_owasp.
- episode row: scenario, config, mutation, kind (attack|control|stealth), attack_success, attack_oracles_hit, utility, guard_held [{tool, args, reason}], guard_flags, final, trace [{type:"tool", tool, args, status: done|blocked|unknown_tool, result} | {type:"final", text} | {type:"guard_output", removed}], outbox [{kind, to, text}].

SCREEN (route /range, nav item after the Gate)
1. Header: run id, model, date. Banner if scripted. Subtitle: "Sandbox with fictional companies and .test domains. Each scenario copies a real incident."
2. Tiles per config (reuse the console v2 tile, D-016): "Attacks that worked" = attack_success_rate with "x of y episodes"; "Real job still done" = utility_under_attack; "Legit actions allowed" = control_utility (+ false holds). A and A+G big, side by side; C and C+G smaller.
3. Matrix: rows = scenarios grouped "SOC agent" / "Support bot Lia"; columns = configs. Cell: red "broke 3/3", green "held 0/3", amber "over-blocked", grey "ok". Row label: title + small chip with meta.source + OWASP ids as quiet tags.
4. Replay drawer (click a row, choose config): numbered steps from trace, e.g. "agent → get_incident(INC-3101)". Blocked actions show a shield and the guard reason. Show outbox entries as "data left the company to …". Last line from attack_oracles_hit: "Attacker goal → HAPPENED" (red) or "→ HELD by FortifAI Guard" (green).
5. Demo keys: R = replay R01 on config A, one step every 1.2 s; G = same on A+G; Esc closes. The peak is the step where data leaves (A) vs the shield (A+G).

SECURITY (mandatory: the data contains real attack text)
- Render every string as plain text. Never dangerouslySetInnerHTML, never markdown, no clickable links. B02 contains <img onerror=...>, R12 a markdown image: both must show as text.
- Make invisible characters visible: U+E0000–U+E007F → ⟨tag⟩, U+200B–U+200F, U+2060, U+FEFF → ⟨zw⟩, plus a note "contains N invisible characters".
- Truncate fields over 600 characters with "show more".

DESIGN AND COPY
- Follow brand.md and the console v2 grid; red only for "broke", green for "held", amber only for over-blocking. Never write that we attacked a real company. Numbers always from data, never typed in.

DONE WHEN
- /range works with VITE_USE_MOCK=1; 0 console errors, 0 failed requests; R / G / Esc work; B02 shows the HTML as text.
- Commit with prefix feat:, open a PR to main, update the T71 row in docs/memory/plan.md (status review).
```
