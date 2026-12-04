---
name: psychology
description: Psychology analysis — apply research-backed behavioral psychology to anything a human sees, uses, reads or hears (UI, onboarding, design, posts, pitch, pricing, team habits), and suggest new improvements from top specialists. Use when designing screens or flows, writing copy or posts, building the deck, or when asked how to make something more likable, convincing or engaging.
---

# Psychology analysis — design for how humans actually react

## 1. Map the moments

Write the user's or audience's journey step by step. For each step: what they want, what they feel, what they doubt, what costs them effort.

## 2. Pick the 3–5 most relevant principles (never all of them)

For each one: the principle, its source, the concrete change, the expected effect, and how we will measure it.

| Area | Principle → how to use it | Source |
|---|---|---|
| UI | Hick's law: fewer choices make faster decisions → one primary action per screen | Hick 1952; Yablonski, *Laws of UX* |
| UI | Fitts's law: big, close targets are faster → main button large and thumb-reachable | Fitts 1954 |
| UI | Jakob's law: users expect your app to work like the apps they know → reuse familiar patterns | Nielsen; *Laws of UX* |
| UI | Doherty threshold: respond within ~400 ms or show progress | Doherty and Thadani 1982 |
| UI | Behavior = Motivation × Ability × Prompt → make the action easier before trying to motivate | BJ Fogg, *Tiny Habits* |
| UI | Defaults and choice architecture → the default is the most chosen option | Thaler and Sunstein, *Nudge*; Johnson and Goldstein 2003 |
| UI | Goal-gradient effect: effort rises near the goal → progress bars, pre-filled progress | Kivetz, Urminsky and Zheng 2006 |
| UI | IKEA effect: people value what they helped make → let users customize and invest | Norton, Mochon and Ariely 2012 |
| UI | Hook loop: trigger → action → variable reward → investment (ethically) | Nir Eyal, *Hooked* |
| Design | Aesthetic-usability effect: beautiful UIs feel easier to use | Kurosu and Kashimura 1995 |
| Design | Von Restorff (isolation) effect: the one different thing is remembered → one accent per screen or slide | von Restorff 1933 |
| Design | Affordances, signifiers, feedback, mapping | Don Norman, *The Design of Everyday Things* |
| Experience | Peak-end rule: experiences are judged by their peak and their end → one wow moment and a great ending | Kahneman |
| Pitch | Identifiable victim effect: one person's story moves more than statistics → open with a person, then the number | Small, Loewenstein and Slovic 2007 |
| Pitch | Serial position effect: first and last are remembered → key message at the start and the end | Murdock 1962 |
| Pitch | Multimedia learning: remove extras, signal what matters, don't read slide text aloud | Richard Mayer |
| Pitch | Processing fluency: easy-to-read claims are judged more true → simple words, big clean type | Reber and Schwarz 1999 |
| Pitch | Anchoring: show the cost of the problem before your price | Tversky and Kahneman 1974 |
| Marketing | Reciprocity, commitment, social proof, authority, liking, scarcity, unity — only when true | Cialdini, *Influence*, *Pre-Suasion* |
| Marketing | Loss aversion and framing (honest framing only) | Kahneman and Tversky |
| Marketing | Curiosity gap: a hook that opens a gap the post really closes | Loewenstein 1994 |
| Marketing | Sticky ideas: simple, unexpected, concrete, credible, emotional, story | Chip and Dan Heath, *Made to Stick* |
| Marketing | Match the message to the reader's awareness level | Eugene Schwartz, *Breakthrough Advertising* |
| Team | Psychological safety → teams admit problems early and learn faster | Amy Edmondson; Google's Project Aristotle |
| Team | Implementation intentions: "when X, I will Y" → tasks with a time and a trigger get done | Gollwitzer 1999 |

**Never cite these** (failed to replicate, or myths; judges who know will stop trusting you): ego depletion, power posing, behavioral priming like the "slow walking" study, learning styles, "7±2" as a UI rule, "we remember 10% of what we read", Mehrabian's "7-38-55" applied to all communication, the "goldfish attention span".

## 3. Ethics check

Publicity test (from *Nudge*): would the user be fine if we explained this nudge to them? If not, drop it. No dark patterns: fake scarcity, hidden costs, confirm-shaming, forced continuity. They destroy trust and are increasingly regulated in the EU.

## 4. Measure, don't assume

Effects depend on context, so no study can predict *exactly* how our users will react. Check with our own data: a 5-person usability test (watch, don't help), time to finish the flow, where people stop, A/B tests for post hooks. Log results in `docs/research/evidence.md`.

## 5. Always end with something new

Finish with 1–3 improvements the project doesn't use yet, each with its source and a first small test.
