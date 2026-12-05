# Decisions — Polihack

> Append-only. Newest on top. Never edit an old decision: write a new one and mark the old as `superseded by D-00X`.
> Log anything someone could later ask "why did we do it like this?" about.

<!-- Copy this block for each new decision:

### D-00X · YYYY-MM-DD · Short title
- Decision:
- Why:
- Alternatives we rejected:
- Owner:
- Status: active

-->

### D-006 · 2026-12-05 · Stack and code layout for VIGIL
- Decision: Python 3.11 + FastAPI + Pydantic backend in `src/backend/`, JSON files (or SQLite) for data, Gemini (free AI Studio key) and/or OpenAI via official SDKs, React + Vite + Tailwind in `src/frontend/`, `aiosmtpd` on port 1025 for the live email. `src/backend/schemas.py` is the contract between the three builders. Keys only in `.env`.
- Why: one laptop, one process, stack the brief's spec is written for; the §2 map puts the brief's `vigil/` folders under `src/`.
- Alternatives we rejected: a database server; separate repos.
- Owner: Coleg 1 (tech lead)
- Status: active

### D-005 · 2026-12-05 · Roles for VIGIL
- Decision: Coleg 1 = backend + agents (tech lead); Coleg 2 = data + security, plays the "hacker" in the demo, runs mentor interviews; Coleg 3 = frontend + design; Alex = lead: product, pitch, demo, integration. Details in `team.md`. Real names to replace "Coleg N".
- Why: matches the split in the VIGIL brief; every area has one owner.
- Alternatives we rejected: everyone builds, pitch at the end (pitch must shape the build).
- Owner: Alex (lead)
- Status: active

### D-004 · 2026-12-05 · VIGIL replaces AEGIS: crash test for AI security-triage agents
- Decision: Build what `docs/research/VIGIL brief pentru echipa PoliHack v21.md` describes: a crash test for AI phishing-triage agents (reference agents A/B/C on Gemini/GPT, 6 walls, miss rate + false alarms, crash replay, damage map, fix + retest, release gate), plus a human layer (canary cases, room/team-level only) and a load-aware attack scheduler. Demo = 3 traps on the jury, then the product.
- Why: agents that auto-close alerts already ship (Microsoft, CrowdStrike, Google) and attackers already target them (E46–E52); fully buildable with laptops, phones and APIs, no hardware or third-party systems; strong live demo ("I'm the hacker"); estimated Patrocle ≈ 9.2/10, conditional on real mentor interviews.
- Alternatives we rejected: AEGIS + TRAPDOOR (D-003) and the 9 ideas listed in the VIGIL brief, each with its reason there.
- Owner: Alex (lead)
- Status: active. Supersedes D-003.

### D-003 · 2026-12-04 · AEGIS = capability gateway between AI agents and doors + TRAPDOOR
- Decision: Build what `docs/pitch/idea.md` (team brief) describes. AEGIS is a code-level Policy Decision Point between an AI agent and physical tools (doors, visitor passes, cameras). Each action is checked against (1) a capability issued from the authorized human's request *before* the agent reads untrusted content (CaMeL-style planner/reader split, credited), (2) physical presence (signed QR/badge + person seen on camera), and (3) identity signals. TRAPDOOR: a proven injection (out-of-capability request coming from untrusted input) gets a fake "success" and a decoy QR pass; scanning it at the door keeps the door locked, captures the face (only at trigger time, for GDPR), raises an alert and builds the attack timeline. Doors and cameras are a digital twin (optional real lock via Home Assistant). The demo is a sketch: narrator, employee, attacker, operator.
- Why: the problem is real and current (Genetec, Brivo, Hospitable, Seam and Home Assistant already expose unlock tools to AI agents; Gemini + Google Home, EchoLeak and GitHub MCP show injection reaching real systems). TRAPDOOR gives the pitch its peak moment ("Others block the attack. AEGIS catches it."). Rubric: demo 50% · pitch 25% · validation 12.5% · market 12.5%.
- Open design points (must be settled before coding): (a) visitor-facing agents (AI receptionist), where the requester is itself untrusted, need a capability ceiling, e.g. at most one pass for their own verified booking; (b) TRAPDOOR fires only when the request is out-of-capability AND originates from untrusted input, otherwise confirm or block, so legitimate users are never trapped; (c) a scripted answer for each presence bypass (tailgating, photographed QR).
- Alternatives we rejected: D-002's camera-VLM perception firewall alone (weaker real-world anchor, no "catch" moment).
- Owner: Alex (lead)
- Status: superseded by D-004.

### D-002 · 2026-12-04 · Build AEGIS: a firewall for AI that sees the physical world
- Decision: Build AEGIS v3 (software only). A VLM front-desk agent is protected by 3 layers: a perception firewall (camera OCR/QR tagged untrusted + injection detector), provenance tracking (untrusted data never becomes a command, CaMeL-style, credited), and an action policy with cross-layer consensus ("no single surface can open a door"). Also: correlation → incident → NIS2 24h draft for DNSC, and an attack-success-rate benchmark (unprotected vs protected).
- Why: the only candidate with a *real* physical layer and no hardware. A live attack run by a juror helps the pitch (25%), and the benchmark gives hard numbers for technical (50%) and validation (12.5%). Criteria announced: 50% technical · 25% pitch · 12.5% validation · 12.5% market. Details in `docs/pitch/ideas-debate.md`, sources in `docs/research/evidence.md`.
- Alternatives we rejected: Helpdesk Shield (physical layer simulated, weak deepfake detection), AI Agent Firewall alone (no physical layer; it becomes AEGIS's layer 2 anyway), CrossPath attack-path graph (no live attack), AEGIS-lite with BadUSB (needs hardware), citizen anti-fraud app (Bitdefender Scamio exists).
- Owner: Alex (lead)
- Status: superseded by D-003.

### D-001 · 2026-12-04 · Use the startup kit structure
- Decision: All work follows `AGENTS.md`, with memory in the six files of `docs/memory/`.
- Why: one place for everything, every teammate's AI agent reads the same context.
- Alternatives we rejected: loose docs and chat history.
- Owner: team lead
- Status: active
