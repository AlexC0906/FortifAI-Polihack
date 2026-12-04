---
name: audit
description: Security and legal audit of a project before a demo, a deploy or a launch — secrets, login and session security, access control, API protection, injection, headers, dependencies, AI features, plus EU/Romanian law (GDPR, cookies, consumer law, AI Act, Cyber Resilience Act, accessibility, licenses). Use before every deploy, before a hackathon submission, when touching auth, data or APIs, or when asked "is this secure / legal?".
---

# Audit — security and law

**Honest target.** No one can promise "99% safe against every attack", and no tool can measure it. What we *can* do: zero known critical or high issues, every OWASP Top 10:2025 category checked, OWASP ASVS Level 1 as the baseline for an MVP, secrets never exposed, and every legal obligation that applies to us identified and handled. That is far above what most startups ship.

**Not legal advice.** The legal part finds what applies and what to do. Before taking real users' data at scale or charging money, get a lawyer to review it (university legal clinics and startup programs often do this for free).

## Modes

| Mode | When | Time | Read |
|---|---|---|---|
| **Quick** | hackathon submission, demo day, small change | 20–30 min | the Quick list below |
| **Full security** | before the first real deploy, then every big release | 2–4 h | `references/security.md` |
| **Full legal** | before collecting real users' data, launching, or charging money | 1–2 h | `references/legal.md` |

## Quick audit (do all of it)

1. **Secrets**: run `gitleaks detect` (scans the whole git history). No keys in code, commits, screenshots, the deck or the demo video. `.env` is gitignored. Anything in a frontend or mobile bundle is public, including `EXPO_PUBLIC_` and `NEXT_PUBLIC_` variables. A leaked key gets **rotated**; deleting the commit is not enough.
2. **Access control**: log in as user B and try to read and edit user A's data through the API (not just the UI). Supabase: RLS on for **every** table, `service_role` key never in client code, Security Advisor shows no errors.
3. **Auth**: proven provider (Supabase Auth or similar), no homemade password storage, rate limit on login and reset, generic error messages ("wrong email or password").
4. **API**: every endpoint checks who is calling; CORS is not `*` on authenticated routes; inputs validated with a schema; limits on page size and request rate.
5. **Dependencies**: `npm audit` or `osv-scanner`; no critical issues; every package name double-checked (AI sometimes invents package names that attackers then register).
6. **Deploy**: HTTPS only, security headers set (check with securityheaders.com or the MDN HTTP Observatory), debug mode off, no stack traces shown to users.
7. **Claude's own reviewer**: run `/security-review` in Claude Code on the branch.
8. **Legal minimum**: privacy notice if you collect any personal data (even an email); no analytics or tracking cookies before consent; credit for licensed assets and map data (OpenStreetMap needs attribution); hackathon rules on code ownership checked.

## Output — the audit report

| # | Area | Finding | Severity | Where (file:line / URL) | Fix | Owner | Status |
|---|---|---|---|---|---|---|---|

Severity: **Critical** (exploitable now, data or money at risk: fix before anything else) · **High** (fix before deploy) · **Medium** (fix this sprint) · **Low** (backlog).

**Keep open findings private.** Write the report to `.audit/YYYY-MM-DD-audit.md` (gitignored), never to a public repo while issues are unfixed. Put the fixes in `docs/memory/plan.md` as tasks with neutral titles ("T21 harden auth flow"). After everything is fixed, a summary can go to `docs/archive/`.

Finish with: what was checked, what was **not** checked (be explicit), the top 3 risks left, and the date of the next audit.
