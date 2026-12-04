# Legal audit — EU and Romania

**Not legal advice.** This finds what applies and the usual way to comply. Dates and thresholds change: confirm the current text on official sources (EUR-Lex, ANSPDCP, ANPC, DNSC) before relying on a detail, and get a lawyer for the launch.

Step 1: answer the **scope questions** (they decide which sections apply). Step 2: go through the applying sections. Step 3: add the fixes to `plan.md` and the remaining risks to the report.

## Scope questions
1. Do we collect or process any personal data (email, name, location, IP, photos, device IDs, analytics)? → §1, §2
2. Do we sell anything or charge money? Is it B2C? → §3, §8
3. Can users post content visible to others? → §4
4. Does the product use AI that talks to users or generates content? Is it used in education, hiring, biometrics or scoring people? → §5
5. Do we distribute software or an app commercially in the EU? → §6
6. Do we have 10 or more people, or more than €2M in turnover? → §7
7. Do we use third-party code, fonts, images, maps or data? → §9
8. Is this a hackathon project? → §10

## 1. GDPR (personal data)
- **Map the data**: what data, why, legal basis (consent, contract, legitimate interest, legal obligation), where it is stored, who receives it, how long it is kept.
- **Minimize**: collect only what the feature needs. Location: approximate rather than precise where possible, not in the background unless essential.
- **Privacy notice** (Articles 13/14), in plain language: who we are and how to contact us; purposes and legal bases; recipients (Supabase, Netlify, analytics, AI APIs…); transfers outside the EU and the safeguard used; retention; the user's rights; the right to complain to ANSPDCP (the Romanian data protection authority).
- **Processors**: a data processing agreement (DPA) accepted with each provider that handles personal data; check where they store data and what transfer mechanism they use for non-EU transfers (EU-US Data Privacy Framework or standard contractual clauses).
- **User rights in the product**: access/export, correction, **delete account** (really deletes, including files and backups within the stated time), withdraw consent.
- **Security** (Article 32): the security audit is part of GDPR compliance.
- **Breaches**: a written plan. Notify ANSPDCP within 72 hours when a breach risks people's rights; tell affected users when the risk is high.
- **DPIA** (impact assessment) when processing is likely high-risk: large-scale location tracking, profiling, sensitive data, systematic monitoring.
- **Children**: if minors can use it, the age for consent to online services applies (16 by default under GDPR; check Romanian law) and needs parental consent below it.
- **Special categories** (health, religion, ethnicity, sexual orientation, biometrics): avoid unless essential; they need explicit consent or another Article 9 basis.

## 2. Cookies and tracking (ePrivacy; in Romania Law 506/2004)
- No non-essential cookies, pixels, analytics or SDK tracking before consent. Essential cookies (login, security) are fine.
- Rejecting is as easy as accepting (same level, no dark patterns), nothing pre-ticked, consent can be withdrawn, and consent is logged.
- Prefer cookieless or privacy-friendly analytics to reduce the burden.
- Marketing emails: opt-in consent (or an existing customer relationship for similar products) and a working unsubscribe.

## 3. Selling online and consumer protection
- **Identify the business** on the site (Romanian e-commerce law, Law 365/2002): legal name, registration number, address, contact.
- **Terms and conditions**: clear, accessible before purchase, accepted actively.
- **Consumers (B2C)**: total prices including VAT; 14-day right of withdrawal for distance contracts (with the legal exceptions); cancelling a subscription as easy as signing up; no fake reviews or fake urgency; rules on price-reduction announcements. In Romania, check the ANPC requirements for e-shops (including the ANPC SAL and EU ODR/SOL dispute-resolution information).
- **Payments**: use a payment provider (Stripe or similar) that handles strong customer authentication; never store card data yourself.
- **Before charging money**: a legal entity (e.g. SRL or PFA), invoicing (Romania's RO e-Factura system), VAT registration if applicable.

## 4. Platforms with user content (Digital Services Act)
- Terms that explain content rules and moderation; a way to report illegal content (notice and action); a point of contact; explain removals to the user affected.
- Very small platforms get lighter obligations, but notice-and-action and clear terms are still expected.

## 5. AI features (EU AI Act)
- **Banned practices** (since February 2025): manipulation that exploits vulnerabilities, social scoring, most emotion recognition at work and school, untargeted face scraping, among others. Don't build these.
- **Transparency (Article 50, applicable since 2 August 2026)**: tell people when they interact with an AI system; label AI-generated or manipulated content (deepfakes). The machine-readable marking of synthetic content got a short extension for systems already on the market, so check the current deadline.
- **High-risk uses** (education and exams, hiring, credit scoring, biometrics, access to essential services): heavy obligations, postponed by the 2026 "Digital Omnibus" to 2 December 2027 (2 August 2028 for AI built into regulated products). If the idea touches these areas, flag it early.
- **AI literacy**: the team understands the limits of the AI it deploys (document it briefly).
- Also check the AI provider's terms (allowed uses, data retention, whether prompts are used for training) and say in the privacy notice which AI provider gets user data.

## 6. Cyber Resilience Act (software and apps sold in the EU)
- Covers "products with digital elements" placed on the EU market commercially, including apps and games; non-monetized open source is outside.
- **Since 11 September 2026**: manufacturers must report actively exploited vulnerabilities and severe incidents in their products (to the national CSIRT, in Romania DNSC, via the EU single reporting platform) within strict deadlines.
- **From 11 December 2027**: full security requirements: secure by default, vulnerability handling, security updates, an SBOM, documentation, CE marking.
- For a startup: have a `SECURITY.md` with a contact for reporting vulnerabilities, a basic process for handling them, and keep dependencies updated. Hackathon prototypes that are not placed on the market are generally out of scope.

## 7. Accessibility and size-based rules (European Accessibility Act from 28 June 2025; NIS2)
- Applies to consumer e-commerce services and some other digital services. Microenterprises providing services (under 10 people and at most €2M turnover) are exempt.
- Build to WCAG 2.2 AA anyway: it's cheap at the start, expensive later, and the exemption ends as you grow. Contrast, keyboard navigation, labels, alt text, captions, no information carried by color only.
- Larger entities may also need to supply security information to their clients under NIS2; small startups are usually outside NIS2 itself, but customers in regulated sectors will ask security questions.

## 8. Company and contracts
- Who owns the code and the brand: a short founders' agreement (IP assigned to the company, vesting, roles) before money or a grant arrives.
- Grants (e.g. FIX): read the reporting, eligible-cost and IP conditions.

## 9. Intellectual property and licenses
- Open-source licenses: list the dependencies' licenses (e.g. `license-checker`); be careful with copyleft (GPL/AGPL) in proprietary or hosted code.
- Fonts, icons, photos, music, videos: a license that allows commercial use, plus attribution where required.
- Map data: OpenStreetMap is under ODbL and needs visible attribution ("© OpenStreetMap contributors"); tile providers have their own terms and usage limits.
- Trademarks: search the name in the EUIPO and OSIM (Romania) databases before investing in branding; check domains and app stores.
- AI-generated assets: check the tool's terms for commercial use.

## 10. Hackathons
- Event terms: who owns the IP, whether the code must be public, whether pre-written code is allowed, judging and data rules.
- Demo data: use fake or consented data. Never real people's personal data without permission, and no real attacks on systems you don't own (in a cybersecurity event, test only your own systems or the provided targets).

## Output
Add a "Legal" section to the audit report: each applying obligation → status (done / missing / unclear) → fix → owner. List what needs a lawyer before launch.
