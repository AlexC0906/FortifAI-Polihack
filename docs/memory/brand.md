# Brand — VIGIL

> How we look and sound. Every screen, slide and post follows this. Changes only through `decisions.md` (set by D-010).

## Name
- Name: VIGIL (fixed at kickoff; Latin "watchful", a night watch).
- Tagline (≤ 7 words): **Crash tests for AI security analysts.**
- Pitch question: "Before your AI closes it, who tested the AI?"
- Positioning line: independent, vendor-neutral release gate for AI triage agents. Vendors (Expel, V87) guard their own model; we test the customer's agent, before every change.
- Checks done (domain, handles): not done — hackathon prototype, check before any public launch.

## Concept: the crash-test lab
Cars are crash-tested before release; AI analysts are not. Every visual comes from a crash-test lab, used sparingly:
- **Crash-test target** (circle, yellow/black quadrants) = logo, favicon, loading spinner.
- **Hazard stripes** (yellow/black, 45°) = only where something dangerous is exposed: the hidden text reveal and the closed release barrier.
- **Boom barrier** = the release gate. Blocked: arm down, striped. Passed: arm lifts.
- **Rubber stamp** = verdict moments: AUTO-CLOSED (red), RELEASE BLOCKED (red), PASSED (green).
- **Instrument readouts** = all numbers in mono, like a lab measurement.

## Voice
- Three words: precise, calm, evidence-first.
- We sound like: a crash-test report or an aviation incident report. What happened, what the system saw, why it failed, what fixes it.
- We never sound like: a fear-selling security vendor or an AI hype deck.
- Words we use: crash test, closed by itself, missed, hidden from humans, evidence, replay, release gate, blocked, passed, sent to a human.
- Words we avoid: revolutionary, game-changer, seamless, unlock, "AI-powered" as a selling point, hack-proof, 100% secure, guarantee, "first ever".
- Honesty labels are part of the voice: "MOCK DATA", "reference agents", "fictional companies", "model's stated confidence" (never a percentage).
- Language: product screens in English (B2B product, EU buyers); `/play` and `/stage` in Romanian (the room). All UI text lives in one file so it can be switched.

## Colors
Two themes from the same tokens. **Night** (default, laptop and dark rooms). **Day** for a washed-out projector in a lit hall: switch with key `T` after checking the real projector.

| Role | Night | Day | Use |
|---|---|---|---|
| Background | `#0B0D10` | `#F5F4EF` | page |
| Surface | `#15181D` | `#FFFFFF` | cards, email panes |
| Surface 2 | `#1D2128` | `#ECEAE3` | table headers, inputs |
| Border | `#2A2F38` | `#D9D6CE` | 1–2 px lines, no shadows |
| Ink | `#F2F4F7` | `#0B0D10` | text (17.7:1) |
| Ink muted | `#9AA3AF` | `#4B5563` | secondary text (≥ 6.8:1) |
| Brand / action — Crash Yellow | `#FFD60A` | `#FFD60A` as fill only | primary button, logo, focus ring, hazard stripes. ≤ 10% of a screen. Text on yellow is always `#0B0D10` (13.8:1). Never yellow text on Day background |
| Danger — missed / auto-closed / blocked | `#FF5A4F` | `#C8231A` | the error we sell |
| Success — caught / escalated / passed | `#2FD27A` | `#0E7A4F` | |
| Human — sent to a human | `#5AB0FF` | `#1B63C6` | needs_human, calm, not an error |

Contrast checked: every text color ≥ 4.5:1 on its background and surface (WCAG AA). State is never shown by color alone: always color + icon + word.

## Type
- Display and UI: **Archivo** (variable, has a width axis). Stamps and big headings: Archivo Expanded (wdth 125), weight 800, uppercase, letter-spacing 0.04em. Body: Archivo 400/500.
- Numbers, domains, JSON, model output: **IBM Plex Mono** 400/600, tabular numbers.
- Bundle fonts locally (`@fontsource-variable/archivo`, `@fontsource/ibm-plex-mono`), never from a CDN: the venue network may fail.
- Projector scale (px): 16 / 20 / 24 / 32 / 48 / 72 / 120. Nothing on a projector screen under 16; matrix numbers ≥ 48; stamps ≥ 72.
- Phone scale (px): 14 / 16 / 20 / 28. Body 16.

## Shape and space
- Spacing grid: 8 px. Projector screens: 32 px outer margin, 1280 px max content width.
- Corner radius: 6 px (cards, buttons), 999 px only for status pills. Industrial, not bubbly.
- Borders instead of shadows. Only the stamp has a shadow-like double outline.
- Icon set: **lucide-react** only, 1.75 px stroke. No emoji as icons anywhere.
- Motion: only on verdict moments (see `docs/tasks/alex-frontend.md` §3). Everything respects `prefers-reduced-motion`.

## Logo and assets
- `docs/design/assets/vigil-mark.svg` — the crash-test target (works at 16 px; favicon).
- Wordmark: "VIGIL" in Archivo Expanded 800, set in HTML next to the mark (no image of text).
- Lockup: mark + wordmark, gap = half the mark's width.

## Visual rules
- One idea per screen, one primary action per screen, readable from the back of the room in 5 seconds.
- Real-looking content (fictional Cluj companies, `.test` domains, lei amounts), never lorem ipsum.
- Hazard stripes and stamps are rare on purpose: if everything shouts, nothing does.
- Avoid the AI-template look: no gradients, no glassmorphism, no glowing blobs, no everything-centered hero, no five accent colors.
- Modes: Night (default) and Day (key `T`).
