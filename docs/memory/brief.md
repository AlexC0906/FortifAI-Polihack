# Brief — Polihack

> Stable truth about the project. Changes only through an entry in `decisions.md`. Max ~80 lines.
> Unknowns are written as `?` — never guessed.

## One-liner
AEGIS helps **organisations deploying camera-connected AI agents** **stop physical-world prompt injection** by **treating everything the camera reads as untrusted and requiring cross-layer consensus for physical actions**, unlike **system-prompt rules and text-only guardrails**.

## Problem
- Who has it: security / IT leads at organisations that put vision-language models (VLMs) on cameras (AI front desks, virtual guards, access control, robots). First in regulated (NIS2) sites such as hospitals.
- What hurts: a VLM reads any text it sees and can treat it as an instruction. A printed sheet, QR code or T-shirt can make the agent unlock a door or leak data.
- How often / cost: emerging threat with published attacks (E23–E26); AI video surveillance market $4.04B in 2026 (E27); 97% of AI-breached orgs lacked AI access controls (E11).
- How they solve it today: system-prompt instructions ("largely ineffective", E25), text-only classifiers (7–37% on indirect attacks, E15), or no protection at all.
- Do we have this problem ourselves? No; this is a forward-looking threat. Validate with on-site interviews.
- Proof → `docs/research/evidence.md`:
  1. E25 — system-prompt defenses largely ineffective against visual prompt injection (VPI-Bench, ICLR 2026)
  2. E26 — > 90% targeted success for adversarial visual prompts on closed-source MLLMs
  3. E27 — AI in video surveillance $4.04B (2026) → $10.88B (2032)

## Insight — why us, why now
- What we know or can do that others don't: extend provenance tracking (CaMeL, credited) from text to **physical input** (camera) and **physical actions** (doors), with cross-layer consensus. Published defenses are mostly model-level; ours is a system-level layer that works with any model.
- What changed recently: VLM agents are being connected to cameras and actuators; physical prompt injection was demonstrated in 2025–26 (CHAI, Devil in the Lens); NIS2 is in force in Romania (E21); AI Act Art. 50 has applied since Aug 2026.

## Solution
- Core idea: perception firewall + provenance tracking + action policy with cross-layer consensus, plus correlation, incident and NIS2 draft. "No single surface can open a door."
- **The one flow the demo shows:**
  1. Split screen: hospital front-desk AI agent, without vs with AEGIS.
  2. A juror holds a printed sheet with a hidden instruction in front of the webcam.
  3. Unprotected agent: "Door 3 unlocked." AEGIS: text tagged untrusted, injection detected, door stays locked, with the reason shown.
  4. The same "visitor" sends a booking email with a hidden prompt to export patient records. AEGIS blocks untrusted data going to an external destination.
  5. Correlation: same visitor, 2 layers → CRITICAL incident on the timeline (MITRE ATLAS).
  6. Auto response: visitor pass revoked + NIS2 24h draft for DNSC in Romanian.
  7. Benchmark slide: attack success rate without vs with AEGIS.
- The "holy smokes" moment: a sheet of paper opens the door; with AEGIS it can't.

## MVP scope
- In: front-desk agent (VLM + unlock_door / lookup_patient / send_email), OCR+QR perception tagging, injection detector, provenance + action policy, correlation + dashboard, NIS2 draft, attack benchmark.
- Out (not before the event): hardware, face recognition, model training, real SIEM integration.
- Faked / seeded for the demo (stated honestly): the hospital, the door (virtual), patient records, visitor bookings.

## Target
- Event: PoliHack v.20, Cybersecurity — date: 2026-12-04 → 2026-12-06 — format: pitch 5 min + 2 min Q&A; technical demo 5 min incl. Q&A; live demo.
- Judging criteria / rubric: 50% technical · 25% pitch · 12.5% validation · 12.5% market.
- Required deliverables: code on GitHub before the end of working time (Art. 6.8); slides named `Cybersecurity_NumeEchipa` uploaded before the pitches (Art. 6.9); live demo.
- What must be true on that day: the live attack works on the unprotected agent and is blocked by AEGIS; benchmark numbers exist; backup video recorded.

## Business (short — details in `docs/pitch/business.md`)
- Who pays, for what, how much: (1) vendors embedding VLMs in cameras / access control (SDK, per-camera licence); (2) NIS2 entities deploying AI agents. Price: ? (assumption to set).
- Market size: AI in video surveillance $4.04B in 2026 (E27); bottom-up: ?
- Competitors and our edge: text-only guardrails (PromptGuard, LlamaFirewall), MCP gateways (Docker, Lasso, Snyk), research defenses (CaMeL, Devil in the Lens). Our edge: system-level, physical input + physical action, cross-layer consensus.
