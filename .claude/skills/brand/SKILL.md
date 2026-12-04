---
name: brand
description: Create the brand and visual direction of a project (name checks, voice, palette, type, logo direction) and design the core screens of the demo flow so they look premium and consistent. Use for naming, branding, design system, colors, fonts, logo, mockups, UI screens, or when something "looks generic / AI-made".
---

# Brand and design

Output: a filled `docs/memory/brand.md`, assets in `docs/design/assets/`, screens of the one demo flow in `docs/design/screens/`. If the repo isn't available, output the `brand.md` contents as text.

## Step 1 — Inputs

Read `brief.md` (who the user is, the one flow, the holy-smokes moment). Ask the lead 3 things max: 2–3 products whose look they love, the feeling the user should have, light/dark/both.

## Step 2 — Name (only if not fixed)

10 candidates → keep 3 that are short, easy to say in Romanian and English, and hint at the value. For each, check: .com/.ro/.app domain, app store name collisions, Instagram/TikTok handle, meaning in both languages. Present the 3 with results; the lead picks; log a decision.

## Step 3 — Voice

Three adjectives, plus "we sound like… / we never sound like…", plus 5 words we use and 5 we avoid. Banned by default: revolutionary, game-changer, seamless, unlock, "AI-powered" as the main selling point.

## Step 4 — Visual system

- **Palette**: 1 primary/action color, 1 accent, ink, background, surface, plus state colors. Primary covers ≤ ~10% of any screen. Check contrast: body text ≥ 4.5:1 (WCAG AA). Give hex values and the role of each.
- **Type**: one family for headings and one for body (or one family in two weights). A clear size scale.
- **Shape**: 8 px spacing grid, one corner radius family, one icon set, one shadow style.
- **Logo direction**: 2–3 concepts described simply (wordmark / symbol / both). Simple enough to work at 32 px.
- Write it all into `brand.md`.

## Step 5 — Core screens (only the demo flow)

List the screens the one flow needs (usually 4–8). Design those first; everything else waits.

Where to design (use what is available):
- **Claude Design** (in Claude) for exploring looks and mockups you can share and edit.
- **Websites** (landing page, presentation site): the team's **taste-skill** plugin builds and checks them in a real browser.
- **App screens in code** (mobile, dashboards): `frontend-design`. Don't stack several design skills on the same task.
- Figma if a teammate prefers it — export PNGs to `docs/design/screens/` named `01-onboarding.png`, `02-…`.

## Step 6 — Premium-quality checklist (run on every screen)

- One clear primary action per screen; visual hierarchy readable in 3 seconds.
- Consistent spacing (8 px grid), radius, icon set and font sizes — no one-offs.
- Real content: real place names, real-looking numbers, real photos. Never lorem ipsum.
- Empty, loading and error states exist for the demo flow.
- Avoid the "AI-generated" look: random gradients, emoji used as icons, glassmorphism everywhere, everything centered, five accent colors, generic 3D blobs.
- Thumb-reachable main buttons on mobile; tap targets ≥ 44 px.
- If the `design:design-critique` or `design:accessibility-review` skills exist, run them before calling screens done.

## Step 6b — Psychology

Run the `psychology` skill on the demo flow: map each screen to what the user feels and doubts, apply 3–5 principles, and plan one 5-person test.

## Step 7 — Hand-off

For each screen give the builder: purpose, components, states, exact colors/sizes from `brand.md`, and any animation (duration, easing). Mark M3 in `plan.md`.
