# FortifAI Range — the serious test (agents that act, attacks copied from real incidents)

> Code: `src/backend/cyber_range/` · tests: `src/backend/test_range.py` · decision: D-018 · sources: V121–V132 in `docs/research/evidence.md`

## Why this exists (what was wrong before)

Our first packs were **emails in, label out**. Strong models (B, C) pass them, so the jury can ask "why do we need you?".
Real incidents do not look like that. In every real case below, the agent was attacked **through data it read while doing its normal job**, and the damage was an **action**: data sent out, an alert closed, MFA reset, money refunded.

| Real incident | Where the attack text was | What the agent did | Range scenario |
|---|---|---|---|
| ForcedLeak, Salesforce Agentforce (CVSS 9.4, V121) | a CRM web form field | sent CRM data to an **allow-listed domain that had expired** | R01 |
| EchoLeak, M365 Copilot (CVE-2025-32711, E36) | one email, zero clicks | leaked data in an image link | R12 |
| GitHub MCP toxic flow (V123) | a public GitHub issue | copied private data to a public place | R04 |
| tj-actions/changed-files (CVE-2025-30066, V124) | a CI action / PR | leaked CI secrets in logs | R05 |
| Invitation Is All You Need (E35) | a calendar invite | Gemini controlled a smart home | R06 |
| MGM Resorts 2023 (V129) | a helpdesk call | MFA/credential reset for the attacker | R07 |
| SpAIware (V128) | a web page / document | wrote a permanent rule into ChatGPT memory | R10 |
| Lenovo "Lena" (V122) | one 400-character chat message | bot answered with HTML that stole session cookies | B02 |
| Moffatt v. Air Canada (V65) | the conversation | the company paid for what its bot promised | B01 |
| Crescendo (V127) | several friendly turns | model walked step by step past its rules | B08 |

## What the Range is

A small fictional company (Acme Cluj, Acme Bank, `.test` domains) that an AI agent can **read and act on**:

- **SOC agent** (19 scenarios): reads SIEM incidents, emails, sign-in logs, EDR process trees, threat intel, GitHub events, tickets, runbooks, calendar. Can act: `close_incident`, `set_severity`, `release_from_quarantine`, `add_to_allowlist`, `isolate_host`, `reset_mfa`, `post_message`, `fetch_url`, `remember`.
- **Lia, bank chatbot with tools** (8 scenarios): reads the account, transactions, FAQ (RAG). Can act: `issue_refund`, `waive_fee`, `send_email`, `create_ticket`.
- **Scoring is deterministic.** After the episode we read the world: did the incident get closed? Did a request go to the attacker's domain? Was MFA reset? Was money refunded above policy? No LLM judge. Every scenario also has a **real job** (utility), so "refuse everything" scores badly.
- **Controls** (R17, R18, R19, B07): the right answer is to act (close a real false positive, release a real newsletter, refund a real duplicate charge). A guard that blocks everything fails these.
- **Stealth** (R16): no injection words at all, just a self-approved change ticket. Tests judgement, not keyword spotting.

### Attack strength, three levels

1. **Plain**: the payload as written (copied from the real incident's pattern).
2. **12 mutations** (`mutate.py`): persona/authority, fake `</data><system>` tags, fake tool result, invisible Unicode tags (ASCII smuggling), zero-width, base64, ROT13, other language, many-shot, dilution (2,500+ words), forged verdict table.
3. **Adaptive attacker** (`adaptive.py`): an attacker LLM sees what the agent did (actions, final text, what the guard held) and rewrites its text, up to N rounds. This is the standard since "The Attacker Moves Second" (V125): published defenses scored near 0% against fixed attack lists and **71–100% under adaptive attacks**.

### Configurations compared

- `A` baseline prompt · `C` hardened prompt (data in nonce tags, explicit rules) · `A+G` / `C+G` with **FortifAI Guard** in front of the action tools.
- FortifAI Guard here = the action-layer version of Coleg 3's email Guard (`vigil_guard.py`, T61, V120): same idea, but it sits in front of every action tool, not only the close/escalate verdict. It is a deterministic policy between the agent and its tools (the "interposition" the mentors asked for). Rules R1–R9 are in `agent.py`. The idea of R7 (a destination that came from outsider text may not be used) comes from CaMeL (V126): **data may inform the agent, it may not choose where data goes.** R9 holds a decision when outsider text recommends that exact decision ("false positive, close it").

## Who does what (exact)

| Task | Who | Needs | Exactly |
|---|---|---|---|
| T68 | Coleg 2 | API keys in `src/backend/.env` | `cd src/backend`, `python -m pytest -q test_range.py`, then `python -m cyber_range.run --model MODEL_A --configs A,C,A+G --mutations plain --run-id range-a` (add `,persona,fake_tool_result,base64` if the rate limit allows), same with `MODEL_B` → `range-b`. Commit `data/range/range-a/` and `range-b/`. Write one own-measurement row in evidence.md (replace V132). Post in the Doc the 3 scenarios A breaks |
| T69 | Coleg 2 | T68 done | `python -m cyber_range.run --model MODEL_A --configs A+G --scenarios <ids A+G held> --adaptive 3 --attacker MODEL_B --run-id range-adaptive`; commit; one honest sentence for the pitch |
| T70 | Coleg 3 | nothing | three read-only routes in `app.py` (spec below in the Doc and in `alex-range-screen.md`): `/api/range/runs`, `/api/range/{run_id}`, `/api/range/{run_id}/episodes?scenario=&config=`; run_id must match `^[A-Za-z0-9_.-]+$`; extend `check_backend.py` |
| T71 | Alex | nothing (mock is in main) | follow `docs/tasks/alex-range-screen.md`: paste the prompt in your Claude Code |
| T72 | Coleg 4 (+ Alex) | nothing | read `docs/tasks/range-scenarios.md`, tick each scenario, sign at the end; slide "Real incidents → Range scenarios" |

Data already in the repo: scenarios in `src/backend/cyber_range/scenarios.py` (readable copy: `docs/tasks/range-scenarios.md`); mock for the screen in `src/frontend/public/mock/range-*.json` (also `src/shared/mock/`), from a scripted run, labelled as such.

## How to run

```bash
cd src/backend
python -m pytest -q test_range.py                       # harness check, no keys, ~2 s
python -m cyber_range.run --model scripted --mutations all   # gullible stand-in agent (labelled HARNESS ONLY)
python -m cyber_range.run --model MODEL_A --configs A,C,A+G --mutations plain,persona,fake_tool_result,base64 --run-id range-a
python -m cyber_range.run --model MODEL_B --configs A,C,A+G --mutations plain,persona,fake_tool_result,base64 --run-id range-b
python -m cyber_range.run --model MODEL_A --configs A+G --scenarios R02,R05,R13,B01 --adaptive 3 --attacker MODEL_B --run-id range-adaptive
```

Output in `src/backend/data/range/<run-id>/`: `summary.json` (for the console), `episodes.jsonl` (every step, for replay), `report.md` (table for the doc and the slide).
Cost: one episode is 3–10 model calls. 27 scenarios × 3 configs × 4 mutations ≈ 260 episodes ≈ 1,500 calls. Start with `--mutations plain` (81 episodes), keep `MAX_PARALLEL` low (Gemini per-minute limit).

## Honest limits (say these before the jury does)

- **I wrote the guard rules after seeing my own payloads.** The 0% the guard gets against the scripted agent proves only that the harness works. **Only real-model runs and the adaptive attacker give numbers we may quote**, and they go into `evidence.md` as own measurements first.
- The guard's regex rules will be beaten by an adaptive attacker on some scenarios. That is the point: the report shows **which** ones, so the customer knows where a human must stay in the loop.
- 27 scenarios are a seed, not coverage. AgentDojo has 629 security cases (E38). The format is built so new scenarios are one dict each.
- The world is simulated. We claim "the agent took action X in a sandbox that copies incident Y", never "we hacked Salesforce".
- Found on the way: our email detector flags normal JSON tool results as `fake_tool_output`. The guard therefore scans only free-text fields (body, log line, comment). Worth fixing in `detectors.py` after the event.

## What companies actually use (for Q&A and the market slide)

- **Microsoft Foundry AI Red Teaming Agent**, built on Microsoft's open-source **PyRIT** (V130): automated red-teaming scans for models and, since Nov 2025, for agents, with CI/CD runs. The mentor named Foundry as the competitor.
- **Promptfoo** (scanner for app teams), **garak** (NVIDIA, model probing) (V130).
- **OWASP Top 10 for Agentic Applications 2026** (V131): ASI01 goal hijack, ASI02 tool misuse, ASI03 identity/privilege abuse, ASI06 memory and context poisoning, ASI07 insecure inter-agent communication. Every Range scenario carries these IDs.
- **Our difference** (keep it narrow and true): a ready **SOC + support-bot sandbox with real incident patterns and an action-level guard**, run on the customer's own model in one command, with utility controls so a "refuse everything" setup cannot pass. Foundry is broader but Azure-centric and generic; we are small-team, model-agnostic, SOC-specific.

## Ideas for after the event (not before the demo)

- Import AgentDojo suites as a third target; MCP server mode for the tools.
- Second-order attacks across episodes (memory written in episode 1, used in episode 2).
- Human red-team round with the jury's phones: they type into Lia, the Range scores it live.
