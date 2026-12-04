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

### D-002 · 2026-12-04 · Build AEGIS: a firewall for AI that sees the physical world
- Decision: Build AEGIS v3 (software only). A VLM front-desk agent is protected by 3 layers: a perception firewall (camera OCR/QR tagged untrusted + injection detector), provenance tracking (untrusted data never becomes a command, CaMeL-style, credited), and an action policy with cross-layer consensus ("no single surface can open a door"). Also: correlation → incident → NIS2 24h draft for DNSC, and an attack-success-rate benchmark (unprotected vs protected).
- Why: the only candidate with a *real* physical layer and no hardware. A live attack run by a juror helps the pitch (25%), and the benchmark gives hard numbers for technical (50%) and validation (12.5%). Criteria announced: 50% technical · 25% pitch · 12.5% validation · 12.5% market. Details in `docs/pitch/ideas-debate.md`, sources in `docs/research/evidence.md`.
- Alternatives we rejected: Helpdesk Shield (physical layer simulated, weak deepfake detection), AI Agent Firewall alone (no physical layer; it becomes AEGIS's layer 2 anyway), CrossPath attack-path graph (no live attack), AEGIS-lite with BadUSB (needs hardware), citizen anti-fraud app (Bitdefender Scamio exists).
- Owner: Alex (lead)
- Status: active. Reopen only if the H+4 critical test fails (unprotected agent does not fall for a printed injection). Fallback: AI Agent Firewall.

### D-001 · 2026-12-04 · Use the startup kit structure
- Decision: All work follows `AGENTS.md`, with memory in the six files of `docs/memory/`.
- Why: one place for everything, every teammate's AI agent reads the same context.
- Alternatives we rejected: loose docs and chat history.
- Owner: team lead
- Status: active
