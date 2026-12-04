---
name: pitch
description: Pitch studio — build a near-perfect pitch for a startup, hackathon or demo day — the story (Steve Jobs, Nancy Duarte), real statistics made meaningful, slide design, live demo, business plan and numbers, Q&A drills, rehearsal and a scorecard. Use for pitch decks, presentations, demo day, jury/judges, storytelling, business plan, market size, or rehearsing.
---

# Pitch studio

Inputs: `docs/memory/brief.md`, `docs/research/evidence.md`, `docs/memory/brand.md`, the rubric, the time limit. Outputs: `docs/pitch/story.md`, `docs/pitch/business.md`, the deck. If the repo isn't available, ask for the brief, the evidence and the rubric, and output the same sections as text.

The pitch is built in **versions**. v0 is written right after the problem is locked, because the story decides what gets built. v1 comes at feature freeze, v2 is the final after rehearsals. Every version is graded with the scorecard below.

## The 8 stations (do them in order; open each reference only when you reach it)

| # | Station | Output | Read |
|---|---|---|---|
| 1 | **Room** — run `patrocle`: rubric → a moment in the pitch for every criterion; time weighted by points | "The room" table in `story.md` | — |
| 2 | **One sentence** — the whole pitch in ≤ 15 words a judge could repeat to another judge | "The one sentence" | `references/story.md` §1 |
| 3 | **Story** — hero, villain, what is / what could be, rule of three, the "one more thing" reveal | Story spine + slide list | `references/story.md` |
| 4 | **Numbers** — 3 killer statistics made human-sized; bottom-up market; business model; unit economics | `evidence.md` E-rows + `business.md` | `references/numbers.md` |
| 5 | **Slides** — one idea per slide, glance test, brand system, real product on screen | The deck (Claude Slides artifact by default) | `references/stage.md` §1 |
| 6 | **Demo** — scripted, seeded, cannot fail, the holy-smokes moment | Demo plan in `story.md` | `references/stage.md` §2 |
| 7 | **Script and delivery** — word-for-word, then cue words; memorized open and close | Script in `story.md` | `references/stage.md` §3 |
| 8 | **Pressure test** — `psychology` pass, Genius panel, Q&A "murder board", 3+ timed rehearsals | Q&A table + rehearsal log | `references/stage.md` §4–5 |

## Scorecard — grade every version (0–10 each, write the scores in `story.md`)

| # | Test | 10/10 means |
|---|---|---|
| 1 | Clarity | A stranger can repeat what we do after 30 seconds |
| 2 | Hook | The first 20 seconds have a person, a moment and one striking number |
| 3 | Villain | The problem feels real, costly and personal, with a source behind it |
| 4 | Proof | Every number is sourced, human-sized and on its own slide or line |
| 5 | Demo | Shows the one flow live, ends on the holy-smokes moment, has a backup |
| 6 | Why us / why now | Our insight and unfair advantage are explicit |
| 7 | Business | Who pays, how much, how we get the first 100 users, bottom-up market |
| 8 | Rubric coverage | Every criterion has a visible moment, using its own words |
| 9 | Design | Every slide passes the 3-second glance test; brand-consistent; real product on screen |
| 10 | Delivery | Under time with 10% spare, open and close memorized, no filler words |
| 11 | Memorability | The rule-of-three takeaways come back at the end and are easy to repeat |
| 12 | Truth | Nothing invented, mockups labeled, Q&A-proof |

Any score under 7 is the next thing to fix. Don't polish design while story or proof is under 7.

## Truth rule

No invented users, numbers, partners or quotes. A prototype is called a prototype. Projections are labeled as assumptions. Judges forgive "early", never "fake".
