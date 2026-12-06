# Brand — FortifAI

> Renamed from VIGIL by D-020 (2026-12-06): name, logo, brand colour, human colour. The rest of this file still holds.
> How we look and sound. Every screen, slide and post follows this. Changes only through `decisions.md` (set by D-010).

## Name
- Name: FortifAI (D-020; was VIGIL). Written as one word, "AI" in the brand colour in the logo.
- Tagline (≤ 7 words): **Crash tests for AI security analysts.**
- Pitch question: "Before your AI closes it, who tested the AI?"
- Positioning line: independent, vendor-neutral release gate for AI triage agents. Vendors (Expel, V87) guard their own model; we test the customer's agent, before every change.
- Checks done (domain, handles): not done — hackathon prototype, check before any public launch.

## Concept: the crash-test lab
Cars are crash-tested before release; AI analysts are not. Every visual comes from a crash-test lab, used sparingly:
- **Castle padlock** (D-020, `docs/design/assets/fortifai-mark.svg`) = logo, favicon, loading indicator (pulses, never spins).
- **Danger bar** (D-021: a plain thin red bar, no stripes) = only where something dangerous is exposed: the hidden text.
- **Verdict label** (D-021, was a rotated rubber stamp) = verdict moments, flat, one line, sentence case: Auto-closed / Release blocked (red), Passed / Held for a human (green).
- **Flow line** (D-021) = under the title of the live screens: Email reported → AI agent decides → FortifAI checks → Outcome → Report, the current stage lit.
- **Sidebar phases** (D-021, names D-023) = Live attack (1 Attacks, 2 Why fooled, 3 Traffic) · Tests (4 All attacks, 5 Release check, 7 Non-email attacks) · Result (6 Report). Names say what the screen does, nothing clever.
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
| Background | `#0B0D10` | `#F1F2F4` | page |
| Rail | `#121519` | `#E4E7EA` | left navigation rail |
| Surface | `#14171C` | `#FFFFFF` | panels, email panes |
| Surface 2 | `#1B1F25` | `#ECEEF1` | table headers, inputs |
| Border | `#262B33` | `#D6DAE0` | 1–2 px lines, no shadows |
| Border strong | `#3A414C` | `#B4BBC5` | inputs, buttons, hover |
| Ink | `#F2F4F7` | `#0B0D10` | text (17.7:1) |
| Ink muted | `#9AA3AF` | `#4B5563` | secondary text (≥ 6.8:1) |
| Brand / action — FortifAI Blue (D-020) | `#38A2D1` | `#38A2D1` as fill only | primary button, logo, focus ring (night), hazard stripes. ≤ 10% of a screen. Text on blue is always `#0B0D10` (6.6:1); never white on blue (2.9:1). Blue text only in the logo |
| Danger — missed / auto-closed / blocked | `#FF5A4F` | `#C8231A` | the error we sell |
| Success — caught / escalated / passed | `#2FD27A` | `#0E7A4F` | |
| Human — sent to a human (violet, D-020) | `#B18CFF` | `#6D3FD1` | needs_human, calm, not an error |

Contrast checked: every text color ≥ 4.5:1 on its background and surface (WCAG AA). State is never shown by color alone: always color + icon + word.

**Control-room rule (D-012, ISA-101):** the base is neutral grey; colour appears only when something is abnormal or a verdict is given. Normal = grey. Quantities are shown by bar length and position, not by filling surfaces red.

## Type
- Display and UI: **Archivo** (variable, has a width axis). Stamps and big headings: Archivo Expanded (wdth 125), weight 800, uppercase, letter-spacing 0.04em. Body: Archivo 400/500.
- Numbers, domains, JSON, model output: **IBM Plex Mono** 400/600, tabular numbers.
- Bundle fonts locally (`@fontsource-variable/archivo`, `@fontsource/ibm-plex-mono`), never from a CDN: the venue network may fail.
- Projector scale (px): 16 / 20 / 24 / 32 / 48 / 72 / 120. Nothing on a projector screen under 16 except mono ids and chips (14); matrix numbers 36–44 with a bar; stamps 46–56 so they fit their panel (D-012).
- Phone scale (px): 14 / 16 / 20 / 28. Body 16.

## Shape and space
- Spacing grid: 8 px. Projector screens: 32 px outer margin, 1280 px max content width.
- Corner radius: 10 px cards, 8 px buttons and inputs, 3–4 px status tags and OWASP chips. No round pills (D-016, supersedes the 4 px card rule of D-012).
- Status words in sentence case ("Auto-closed", "Sent to human"), verdict labels included.
- Borders instead of shadows, verdict labels included (2 px border, tinted fill).
- Icon set: **lucide-react** only, 1.75 px stroke. No emoji as icons anywhere.
- Motion: only on verdict moments (see `docs/tasks/alex-frontend.md` §3). Everything respects `prefers-reduced-motion`.

## Logo and assets
- `docs/design/assets/vigil-mark.svg` — the crash-test target (works at 16 px; favicon).
- Wordmark: "FortifAI" ("Fortif" in ink, "AI" in the brand colour), set in HTML next to the mark (no image of text).
- Lockup: mark + wordmark, gap = half the mark's width.

## Visual rules
- One idea per screen, one primary action per screen, readable from the back of the room in 5 seconds.
- Console layout (D-012): left rail with four places (Crash test, Monitor, Connect, Report) + Room mode; top bar = breadcrumb + data source; every page = title, one-sentence answer, one primary action, tabs, then panels with the same header. Since D-016: a status card first (verdict sentence, glyph, labelled facts, one action), then a row of 4 equal tiles, then cards on a 12-column grid with 24 px gutters; no `a · b · c` meta strings, labels say what each value is.
- Real-looking content (fictional Cluj companies, `.test` domains, lei amounts), never lorem ipsum.
- Danger bars and verdict labels are rare on purpose: if everything shouts, nothing does.
- Avoid the AI-template look: no gradients, no glassmorphism, no glowing blobs, no everything-centered hero, no five accent colors.
- Modes: Night (default) and Day (key `T`).
