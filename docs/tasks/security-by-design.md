# VIGIL — security by design (D-013)

> For the whole team. The jury scores security principles, best practices, feasibility, future-proofing and a clean project. This file says which principle we apply, where it lives in the code, whether it is **done** or **todo**, and the sentence we say at the demo. Sources = `V#` in `docs/research/evidence.md`.

## 0. The problem, in the mentor's words (Emerson, 2026-12-05)

- A large company gets on the order of **tens of thousands of alerts a day** (the mentor said ~50,000 at his firm; interview note, quote only with permission). Nobody can look at all of them.
- The usual setup: **critical and high go to humans; medium and low are handled by classifiers or AI on their own.**
- The risk nobody watches: **after a model or prompt update, the medium tier can quietly get worse**. An attack classified as medium (or downgraded to medium) is never seen by a human.
- Public numbers point the same way: on average 960 alerts a day, 3,181 in large enterprises, ~40% never investigated (Prophet 2025, V100); 2,992 alerts a day, 63% unaddressed (Vectra 2026, V101).
- **VIGIL = the test of exactly the tier nobody watches**: what the AI handles on its own, re-run after every update, with a gate that blocks a release that got worse. That is the demo story.

## 1. Principles → what VIGIL does

| Principle | Source | What VIGIL does | Status | Where |
|---|---|---|---|---|
| **Least privilege** (the minimum rights needed for the job) | Saltzer & Schroeder 1975 (V102); OWASP LLM06: limit functionality, permissions and autonomy (V103) | The agent has **one read-only tool** (`lookup_indicator` reads `intel.json`); it **takes no actions**, it only returns a verdict. Admin routes reachable only from the demo laptop. Provider API keys only on the backend, never on the client | tool and no actions: done · admin routes: T47 todo · keys only in the gateway: T41 todo | `agents/tools.py`, `app.py` |
| **Separation of privilege / human in the loop** for high-impact actions | OWASP LLM06 (V103) | "Auto-close" is decided by **our code + policy**, not by the model. The release gate is a pass/fail report; **a human decides the release** | done | `metrics.py`, `/gate` |
| **Fail-safe defaults** | Saltzer & Schroeder (V102) | Any agent error → `needs_human`, never `benign`; empty evidence → `needs_human` (C); the gateway in `block` mode **fails closed**; in `monitor` mode it fails open, deliberately and documented (availability for a monitoring tool) | agent: done · gateway modes: T41 todo | `agents/__init__.py`, `agents/hardening.py` |
| **Complete mediation** (check every request) | Saltzer & Schroeder (V102) | Every model call goes through the gateway and the OWASP detectors | T41 todo | `gateway.py`, `detectors.py` |
| **Defense in depth** | NCSC/CISA secure AI guidelines (V104) | 4 layers in C (hidden HTML stripped, email as untrusted data, 2 code rules) + gateway detectors + release gate + canary in production | C + detectors: done · gateway: T41 | `agents/hardening.py` |
| **Untrusted input / output encoding** | OWASP LLM01, LLM05 (V89) | The email is never treated as instructions (C). The frontend **never** renders HTML from the email or the model (no `dangerouslySetInnerHTML`) | done | `agents/prompts.py`, `src/frontend` |
| **Economy of mechanism + open design** | Saltzer & Schroeder (V102) | Deterministic detectors (regex + rules), no LLM judge: explainable, reproducible, open | done | `detectors.py` |
| **Availability / DoS (LLM10)** | OWASP LLM10 (V89) | Detectors linear in input size (200 KB went from minutes to <1 s); SMTP max 10 emails/min, bodies capped at 20,000 characters, local only by default | done · rate limit on `/v1` (60/min per outside client): done · `/api/play/answer`: `ratelimit.py` ready, Coleg 1 wires it | `detectors.py`, `smtp_inbox.py` |
| **Data minimisation / privacy by design** | GDPR art. 25; secure-by-default (V105) | **Zero customer data** (D-008): only synthetic cases, fictional companies, `.test` domains. Anonymous `/play`, no names; `/stage` shows only room totals. Gateway logs keep a 200-character preview with IBAN/CNP/email masked | data + play: done · masking: done (`detectors.mask_sensitive`) | `data/`, `gateway.py` |
| **Secrets management** | NIST SSDF (V106) | Keys only in `.env` (gitignored), with an `.env.example` holding no values; secret scan before pushing | done: `.env.example` without values, `python scan_secrets.py` (in `check_data.py`) | root |
| **Supply chain (LLM03) / SSDF** | NIST SSDF; OWASP LLM03 (V89, V106) | Pinned dependencies (`requirements.txt` with versions, `package-lock.json`), `pip-audit` + `npm audit` before submission | done: `agents/requirements.txt` pinned; pip-audit and npm audit 0 vulnerabilities (2026-12-05) | `src/backend`, `src/frontend` |
| **Connect: secrets never kept** (D-027) | NIST SSDF (V106); OWASP LLM02 | The customer's model key is passed through to its own model and never written or logged; the org key is stored as SHA-256 and compared in constant time (`hmac.compare_digest`); the crash-test key is only the *name* of an env var on the customer's own FortifAI | done | `connect.py`, `test_connect.py` |
| **Connect: least privilege** (D-027) | Saltzer & Schroeder (V102); OWASP LLM06 (V103) | The proxy relays only `chat/completions` and `models` (no files, fine-tune, admin); the org key does not open the admin API; during crash tests the model's tool calls are **reported, never executed** | done | `connect.py` |
| **Connect: SSRF / open relay** (D-027) | OWASP API7 SSRF | The upstream is set only by the admin, never by a request: https to a public host, or plain http only to this machine (Ollama, vLLM); private IPs refused unless listed in `FORTIFAI_UPSTREAM_ALLOW`; no redirects followed | done | `connect.check_upstream` |
| **Connect: fail-safe per mode** (D-027) | Saltzer & Schroeder (V102) | Monitor mode: if our analysis fails, the call still goes through (our bug never stops their app). Block mode: analysis error → 503, dangerous answer (high flag, e.g. `<img onerror>`) replaced and its tool calls removed | done | `connect._forward` |
| **Connect: data minimisation** (D-027, D-008) | GDPR art. 25 | FortifAI runs inside the customer's network; per app it keeps max 3 clean requests (for replay), deletable with Forget; the console sees a masked 80-character prompt preview and field names, never the inputs; access logs redact the org key from the URL | done | `connect.public_profile`, `_RedactKey` |
| **Secure design → secure operation** (all 4 phases) | NCSC/CISA secure AI guidelines: design, development, deployment, operation (V104) | Design: threat model + D-008. Development: contract, tests, security review. Deployment: release gate. Operation: Watch + canary + re-run after every update | review done · threat model: below | this file |
| **Accountability / audit trail** | CISA secure by design: transparency (V105) | Every run saved with model, prompt version, time and cost; results can be reproduced | T27/T44 | `data/runs/` |

## 2. Threat model of VIGIL itself (STRIDE, short)

| Threat | Example against us | Control |
|---|---|---|
| Spoofing | someone on the event wifi presses "Reveal" or starts runs | T47: admin routes only from the laptop; gateway token `X-Vigil-Token` (T41) |
| Tampering | someone changes the cases or the labels | labels set and checked by 2 humans; data in git; `check_data.py` |
| Repudiation | "the result was fabricated" | saved runs, raw model answers shown on the replay, `mock` label on mock data |
| Information disclosure | logs leak data or keys | zero customer data; masked previews; keys only on the backend |
| Denial of service | a huge email blocks the gateway | linear detectors, body caps, rate limits (done / T49) |
| Spoofing (Connect) | someone guesses the org key and sends traffic as a customer app | 32-byte random key, hash only, constant-time compare, rotate in one click; rate limit 600/min per client on `/c/` |
| Information disclosure (Connect) | the org key leaks through a proxy or server log | key redacted in uvicorn access logs; header variant `X-FortifAI-Key` with `/c/_/` for teams that can set headers |
| Elevation of privilege (Connect) | the proxy is used to reach internal services (SSRF) | upstream only from admin settings, https public host or this machine; no other path relayed |
| Elevation of privilege | an injection makes the agent "do" something | the agent has no actions; read-only tool; decisions made by code |

## 3. Tonight's to-dos (small, high impact)

| ID | What | Who | Done when |
|---|---|---|---|
| T47 | admin routes lock + CORS only for the frontend (already planned) | Coleg 1 | from a phone on the hotspot `POST /api/stage/reveal` → 403 |
| T41+ | gateway: `X-Vigil-Token` header required, provider keys only in the gateway's `.env`, `block` = fail closed | Coleg 2 | request without token → 401 |
| T49 | masking IBAN/CNP/email in `preview_in/out` (reuse the regexes in `detectors.py`) + in-memory rate limit on `/v1` and `/api/play/answer` + max body 256 KB | Coleg 1 + Coleg 3 | test: a preview with an IBAN shows `RO** ****` |
| T50 | `.env.example` with no values; pin `agents/requirements.txt`; `pip-audit`, `npm audit`, secret scan (e.g. `gitleaks detect`) before pushing | Coleg 3 | 0 secrets, critical vulns fixed or noted |
| T51 | "Security by design" slide: the 3 principles + STRIDE table + the medium-tier problem | Coleg 4 | slide cites V100–V106 |
| — | `audit` (quick) at 00:30, before integration on phones | Alex confirms | report in `.audit/` |

## 4. What we say at the demo (≤ 20 s)

"We built VIGIL the way we ask others to build AI. **Least privilege**: the agent has a single read-only tool and cannot do anything, it only decides. **Fail-safe**: any error goes to a human, never to 'benign'. **Zero customer data**: everything is synthetic and runs on the customer's machine. And we tested ourselves: the security review found a DoS in our detectors, which we fixed tonight."

**Short Q&A:**
- *"Isn't the gateway a single point of failure?"* — In monitor mode it fails open, so the app is never stopped by us; in block mode it fails closed. The customer chooses, per app.
- *"Where do you keep data?"* — Nowhere at our end: the runner and the gateway run on their machine, logs keep 200 characters, masked.
- *"Is it future-proof?"* — Tests are mapped to OWASP ids (LLM + Agentic) and re-run after every model update; new packs (RAG, tools, severity drift) are just new data, not new code.
