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
- Honesty labels are part of the voice: "Recorded run", "Sample data", "reference agents", "fictional companies", "model's stated confidence" (never a percentage).
- Language: product screens in English (B2B product, EU buyers); `/play` and `/stage` in Romanian (the room). All UI text lives in one file so it can be switched.

## Colors
Two themes from the same tokens. **Night** (default, laptop and dark rooms). **Day** for a washed-out projector in a lit hall: switch with key `T` after checking the real projector.

| Role | Night | Day | Use |
|---|---|---|---|
| Background | `#0B0E13` + two soft light fields | `#EEF1F5` + soft light fields | page (D-016) |
| Glass (cards) | `rgba(24,30,39,.62)` + blur 20 px | `rgba(255,255,255,.66)` + blur 20 px | every card; solid `#161B22` / `#FFFFFF` when blur is off or reduced transparency is on |
| Glass edge | `rgba(255,255,255,.08)` | `rgba(15,23,42,.08)` | 1 px card border + 1 px top highlight |
| Rail / top bar | `rgba(14,18,24,.7)` + blur | `rgba(255,255,255,.55)` + blur | left navigation rail, top bar |
| Well | `rgba(255,255,255,.05)` | `rgba(15,23,42,.04)` | inset areas: code, lookups, filters |
| Ink | `#E8ECF1` | `#0F141A` | text |
| Ink muted | `#8F99A8` | `#566170` | secondary text (≥ 4.5:1 on glass) |
| Brand / action — Crash Yellow | `#FFD400` | `#FFD400` as fill only | primary button, logo, focus ring, hazard stripes. ≤ 10% of a screen. Text on yellow is always `#0B0D10` (13.8:1). Never yellow text on Day background |
| Danger — got through / blocked | `#FF6159` | `#C8231A` | the error we sell; status tags use a 10–12% tint of it |
| Success — caught / can ship | `#3DDC8F` | `#0B7A4B` | |
| Human — sent to a human | `#6AAEFF` | `#1B63C6` | needs_human, calm, not an error |

Contrast checked: every text color ≥ 4.5:1 on its background and surface (WCAG AA). State is never shown by color alone: always color + icon + word.

**Control-room rule (D-012, ISA-101):** the base is neutral grey; colour appears only when something is abnormal or a verdict is given. Normal = grey. Quantities are shown by bar length and position, not by filling surfaces red.

## Type
- Display and UI: **Archivo** (variable, has a width axis). Stamps and big headings: Archivo Expanded (wdth 125), weight 800, uppercase, letter-spacing 0.04em. Body: Archivo 400/500.
- Numbers, domains, JSON, model output: **IBM Plex Mono** 400/600, tabular numbers.
- Bundle fonts locally (`@fontsource-variable/archivo`, `@fontsource/ibm-plex-mono`), never from a CDN: the venue network may fail.
- Console scale (D-016), the only sizes on product screens: page title 28/600, status sentence 22/600, section 17/600, body 15/400, label 13/500 muted, number 32–44/600 tabular. Mono only for code, ids and domains.
- Projector scale for `/stage` (px): 16 / 20 / 24 / 32 / 48 / 72 / 120. Nothing on a projector screen under 16 except mono ids and chips (14); matrix numbers 36–44 with a bar; stamps 46–56 so they fit their panel (D-012).
- Phone scale (px): 14 / 16 / 20 / 28. Body 16.

## Shape and space
- Spacing grid: 8 px. Projector screens: 32 px outer margin, 1280 px max content width.
- Corner radius: 16 px cards, 10 px buttons, inputs and wells, 6–7 px status tags and chips (D-016, supersedes D-014).
- Status words in sentence case ("Auto-closed", "Sent to human"); only stamps are uppercase.
- Glass cards: 1 px edge, a soft shadow and a 1 px top highlight. Text on glass keeps ≥ 4.5:1; glass falls back to solid when blur is unsupported or the OS asks for reduced transparency.
- Icon set: **lucide-react** only, 1.75 px stroke. No emoji as icons anywhere.
- Motion: only on verdict moments (see `docs/tasks/alex-frontend.md` §3). Everything respects `prefers-reduced-motion`.

## Logo and assets
- `docs/design/assets/vigil-mark.svg` — the crash-test target (works at 16 px; favicon).
- Wordmark: "VIGIL" in Archivo Expanded 800, set in HTML next to the mark (no image of text).
- Lockup: mark + wordmark, gap = half the mark's width.

## Visual rules
- One idea per screen, one primary action per screen, readable from the back of the room in 5 seconds.
- Console layout (D-016): left rail with four places in demo order (Overview, Tests, Monitor, Connect) + Room mode + theme; top bar = breadcrumb + data source chip (Recorded run / Sample data / Live API). Every page = title + at most one line, one primary action, then a status card (verdict sentence, glyph, labelled facts) and cards on a 12-column grid with 24 px gutters. Yellow only for the one primary action and the current place. No `a · b · c` meta strings. Steppers are horizontal and sticky (Connect).
- Real-looking content (fictional Cluj companies, `.test` domains, lei amounts), never lorem ipsum.
- Hazard stripes and stamps are rare on purpose: if everything shouts, nothing does.
- Avoid the AI-template look: no gradients, no glassmorphism, no glowing blobs, no everything-centered hero, no five accent colors.
- Modes: Night (default) and Day (key `T`).
