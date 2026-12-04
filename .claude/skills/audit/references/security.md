# Full security audit

Built on the OWASP Top 10:2025, the OWASP API Security Top 10, the OWASP Top 10 for LLM Applications and OWASP ASVS (Level 1 baseline). Go area by area. For each item: **check → prove it (command output, screenshot, test) → fix**. Never mark something "OK" without evidence.

## 1. Secrets and keys
- `gitleaks detect` on the full history; `gitleaks protect` as a pre-commit hook.
- GitHub: secret scanning and push protection on; Dependabot alerts on.
- Server-only keys (Supabase `service_role`, OpenAI/Anthropic API keys, Stripe secret, SMTP) live only on the server or in edge-function secrets. Never in the frontend, the mobile app, a public repo, logs, screenshots or the pitch video.
- Publishable keys (Supabase anon/publishable key) are safe in the client **only** if access control (RLS) is correct.
- Rotate anything that was ever exposed. Different keys for dev and production.

## 2. Authentication (login, sessions, reset)
- Use a proven auth provider. Never store passwords yourself; if you must, use Argon2id or bcrypt.
- Passwords: allow long passphrases, block known-breached passwords (Have I Been Pwned range API, k-anonymity), no forced weird complexity rules. Offer MFA or passkeys for anything sensitive.
- Rate limiting and temporary lockout on login, signup, reset and OTP endpoints. CAPTCHA only after suspicious attempts.
- Generic errors: never reveal whether an email exists.
- Email verification before sensitive actions. Reset tokens: random, single-use, short expiry, invalidated after a password change.
- Sessions: web → `HttpOnly`, `Secure`, `SameSite=Lax` (or `Strict`) cookies; mobile → secure storage (e.g. `expo-secure-store`), never AsyncStorage for tokens. Logout and password change invalidate sessions. OAuth with PKCE and exact redirect-URL allowlists.

## 3. Access control (OWASP A01, the #1 risk)
- Every request checks **who** is calling and whether they may touch **this** object (object-level authorization). Changing an ID in the URL or body must never show someone else's data.
- Supabase: RLS on every table, a policy per operation (select / insert / update / delete), tested with two real test accounts. Storage buckets have policies too. Views and RPC functions don't bypass RLS by accident (`security definer` used only on purpose).
- Admin features protected on the server, not hidden in the UI.
- Server-side requests to user-supplied URLs (SSRF): allowlist hosts, block internal IPs.

## 4. Input, output, injection
- Validate every input on the server with a schema (e.g. zod): type, length, format, allowed values.
- Parameterized queries / the ORM; never build SQL or shell commands from strings.
- XSS: let the framework escape output; no `dangerouslySetInnerHTML` or `innerHTML` with user data; sanitize any rich text.
- File uploads: check type by content, cap the size, random file names, private bucket by default, no executing uploaded files.

## 5. API protection (OWASP API Top 10)
- Authentication on every non-public route; JWT verified on the server (edge functions verify the JWT).
- Rate limits per user and per IP; cap request body size and page size.
- Return only the fields the client needs (no `select *` straight to the client).
- CORS: explicit origin allowlist on authenticated routes.
- Mass assignment: never pass the request body straight into an update (a user must not be able to set `role: "admin"`).
- Expensive endpoints (AI calls, maps, email) have quotas, so nobody can run up your bill ("denial of wallet").

## 6. Configuration and deployment (A02)
- HTTPS only; HSTS. Headers: Content-Security-Policy, `X-Content-Type-Options: nosniff`, `frame-ancestors` (or X-Frame-Options), Referrer-Policy, Permissions-Policy. On Netlify, set them in a `_headers` file or `netlify.toml`.
- Production: debug off, source maps not public, no default accounts, no open admin dashboards, directory listing off.
- Errors (A10, mishandling of exceptional conditions): fail closed (deny on error), generic messages to users, details only in server logs.
- Check: securityheaders.com, the MDN HTTP Observatory, SSL Labs; OWASP ZAP baseline scan against the deployed URL.

## 7. Software supply chain (A03)
- Lockfile committed; `npm audit` / `osv-scanner` clean of critical and high issues; Dependabot on.
- Few dependencies (ponytail helps). Check new packages: real repo, downloads, maintainers, exact name (typosquatting, and AI-invented names that attackers register).
- GitHub Actions pinned to versions or commit SHAs; secrets only in environments that need them.

## 8. Cryptography and data (A04)
- TLS everywhere. Use library crypto, never homemade. Random values from a cryptographically secure generator.
- Collect the minimum data; encrypt sensitive fields; backups exist and are tested; delete-account really deletes (including storage files).

## 9. Logging and alerting (A09)
- Log logins, failed logins, password resets, permission denials and admin actions, without passwords, tokens or unnecessary personal data.
- Someone gets an alert on spikes (failed logins, 5xx errors, unusual cost).

## 10. AI features (OWASP LLM Top 10)
- Prompt injection: treat user text and fetched web content as untrusted; the model never gets secrets and has no tool it doesn't strictly need; dangerous actions need a human confirmation.
- Validate and escape model output before rendering or executing it.
- Per-user rate and cost limits.
- Tell users when they are talking to an AI (also a legal duty, see `legal.md`).

## 11. Mobile apps (Expo / React Native)
- Everything in the app bundle is public: no secrets, no hidden admin endpoints.
- Tokens in secure storage; validate deep links; no sensitive data in logs.
- Ask only for the permissions you need, at the moment you need them (location: "while using" first).

## 12. Attack simulation (30 minutes, the best test)
Spend 30 minutes trying to break your own app as an attacker would: a second account trying to read the first one's data, API calls with no token or an expired one, changed IDs, huge inputs, `<script>` in every text field, replayed requests, the reset flow with someone else's email. Record each attempt and its result in the report.

## Tools (free)
| Purpose | Tool |
|---|---|
| Secrets in git | gitleaks; GitHub secret scanning + push protection |
| Dependencies | `npm audit`, osv-scanner, Dependabot |
| Code patterns | Claude Code `/security-review`, Semgrep |
| Running site | OWASP ZAP baseline, securityheaders.com, MDN HTTP Observatory, SSL Labs |
| Supabase | Security Advisor in the dashboard (or `get_advisors` via the Supabase connector) |
