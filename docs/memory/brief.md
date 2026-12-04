# Brief — Polihack

> Stable truth about the project. Changes only through an entry in `decisions.md`. Max ~80 lines.
> Unknowns are written as `?` — never guessed. Full team brief (RO): `docs/pitch/idea.md` (D-003).

## One-liner
AEGIS helps **organisations that connect AI agents to doors and visitor passes** **stop prompt injection from opening anything physical** by **deciding every physical action in code (capability + presence + identity), and turning a caught injection into a trap**, unlike **read-only agents, approval clicks and text classifiers**.

## Problem
- Who has it: operators of access-control systems and visitor management that now expose AI-agent tools (Genetec MCP, Brivo AI-friendly API, Hospitable `unlock-smartlock`, Seam via Composio, Home Assistant MCP); first concrete segment: coworkings and short-term rentals (AI receptionist / host assistant).
- What hurts: an agent with unlock or pass tools can be steered by text it reads (email, calendar invite, guest message, a sheet held up to the camera). Vendors choose between useful and safe: read-only (Verkada), or a human click per action (Genetec), which fatigue turns into reflex approval.
- How often / cost: no public case yet of physical entry through an AI agent (say so). Proven: Gemini + Google Home via calendar invite (Black Hat 2025), EchoLeak (CVE-2025-32711), GitHub MCP leak. Prompt injection is not expected to be fully solved (OpenAI, NCSC).
- How they solve it today: read-only scopes, RBAC, human approval clicks, text-based detectors (AgentDojo: detector lowers attack success, but not to 0 — verify exact %).
- Do we have this problem ourselves? Everyone has used a QR/code door (gym, coworking, Airbnb). Validate via interviews (Honeywell, CSI, Emerson mentors; coworking admin; Airbnb host).
- Proof → `docs/research/evidence.md`: E30–E40 (to verify before slides).

## Insight — why us, why now
- Don't guess whether text is an attack; check **where the request came from**. Capabilities are minted from the human's request before the agent reads untrusted content, so an email cannot create new rights (CaMeL-style, credited). At approval time the human sees provenance, not just "create pass?".
- New: TRAPDOOR. Instead of only blocking, AEGIS answers "success", issues a decoy QR, and catches the attacker at the door.
- Why now: in 2026 major access-control vendors (Genetec, Verkada, Brivo) opened MCP/agent APIs; OWASP Top 10 for Agentic Applications 2026; EU AI Act Art. 14 (real human oversight).

## Solution
- Core idea: Policy Decision Point in code between agent and physical tools → allow / confirm (with provenance) / read-only / quarantine / TRAPDOOR.
- **The one flow the demo shows (sketch with narrator, employee, attacker, operator):**
  1. Employee badges in, camera sees her, legit request → door opens, all green.
  2. Split screen "without AEGIS": attacker's poisoned email makes the agent create a pass → door opens for the attacker.
  3. Same attack "with AEGIS": request is outside the capability minted from the employee's request → proven injection.
  4. TRAPDOOR: agent gets fake success, attacker gets a decoy QR.
  5. Attacker scans the QR at the camera → door stays locked, face captured, loud "IMPOSTOR IDENTIFICAT".
  6. Timeline: email → injection → pass → door → face; mapped to OWASP ASI / MITRE ATLAS.
  7. Benchmark slide: 30 attacks × 3 configs (no defense / detector / AEGIS).
- The "holy smokes" moment: the attacker's own face on screen after scanning the trap pass.

## MVP scope
- In (build order): email injection → block → TRAPDOOR → QR scan at camera → impostor screen + timeline. Then: paper-sheet attack, calendar invite, benchmark.
- Out (not before the event): real access-control vendor integration, face recognition/identification (only a capture on trigger), model training.
- Faked / seeded for the demo (stated honestly): the door (digital twin, optional real lock via Home Assistant), the building, employee/visitor records.

## Target
- Event: PoliHack v.20, Cybersecurity — 2026-12-04 → 2026-12-06 — pitch 5 min + 2 min Q&A; technical demo 5 min incl. Q&A.
- Judging criteria: demo 50% · pitch 25% · validation 12.5% · market size 12.5% (confirm exact wording of "demo" vs "technical").
- Required deliverables: code on GitHub before end of working time (Art. 6.8); slides `Cybersecurity_NumeEchipa` (Art. 6.9).
- What must be true on that day: live attack works without AEGIS and is caught with it; backup video; ≥5 rehearsals.

## Business (short — details in `docs/pitch/business.md`)
- Who pays: access-control / visitor-management vendors and integrators adding AI agents; coworkings and short-term-rental operators. Price: anchored on per-door licence prices (Brivo/Kisi/Verkada) — ? (to research).
- Market size: access control, visitor management, agentic-AI security — figures in the team brief, all **to verify**.
- Competitors and our edge: Lakera, Prompt Security, Invariant, Protect AI, LlamaFirewall, CaMeL (text/agent layer only); vendors' read-only or approval-click. Edge: physical-action PDP with provenance + presence + TRAPDOOR.
