# Stage — slides, demo, delivery, pressure test

## 1. Slides

Paraphrased from Duarte's *slide:ology*, Reynolds's *Presentation Zen* and Gallo.

- **Glance test (Duarte)**: the audience gets each slide in about 3 seconds. If not, split it or cut it.
- One idea per slide. Headline ≤ 6 words, or a single huge number.
- Picture superiority: full-bleed photos and real product screenshots beat icons and bullet lists. No stock-photo handshakes.
- **No bullet walls.** More than ~3 short lines means you should say it, not show it.
- Lots of empty space. One accent color per slide (from `brand.md`), max 2 fonts, a consistent grid and margins.
- Text you say out loud is not also written on the slide (Mayer: redundancy hurts).
- Dark background for keynote-style stages, light for bright rooms. Test on the real projector if you can.
- Build it as a Claude **Slides** artifact (exports PDF/PPTX). Check every slide at full screen and on a phone (judges often see a PDF later).
- The PDF version that judges read later needs short captions the live version doesn't. Make an "appendix" for detail, Q&A backups and sources.

## 2. Demo that cannot fail

- **Show, don't tell**: the demo is the proof. Use real data that looks real.
- One **driver** clicks, one **speaker** talks. Rehearse them together until the hand-offs are invisible.
- Scripted click path, seeded data, logged-in account, notifications off, large font or zoom, phone mirroring tested at the venue.
- Every click has a sentence that tells the hero's story ("Andrei taps here… and his friends get a vote").
- Hold the holy-smokes moment until the end. Pause for 2 seconds after it.
- Backup: a recorded video of the exact same path (`docs/pitch/YYYY-MM-DD-backup-demo.mp4`), and offline mode if possible. If something breaks: "Let me show you the recording", switch, keep going. No long apologies.

## 3. Script and delivery

- Write it word for word, then read it aloud with a timer. Cut to 90% of the time limit.
- Memorize the first 20 seconds and the last 15 exactly. The middle becomes cue words on cards.
- Speak at conversational speed, pause before key numbers and after the reveal. Silence is a tool.
- Body: stand still when you say something important; move during transitions. Face the audience, not the screen. Open hands.
- Energy: rehearsal energy × 1.5 = what the audience perceives as normal.
- Hand-offs between speakers: one sentence, name the next person.
- Banned fillers: "basically", "so yeah", "kind of", "um". Record yourself once and count them.

## 4. Pressure test

1. **Psychology pass**: run the `psychology` skill on the story and the deck.
2. **Genius panel**: 3–5 reviewers apply their published frameworks (Duarte, Gallo, Seibel/YC, Dunford for positioning, plus the real jury persona from Patrocle). Each gives a score out of 10, the biggest weakness and one fix. One red-team reviewer argues why we lose. Paraphrase frameworks, never invent quotes.
3. **Murder board** (Q&A drill): the team fires the 15 hardest questions, rapid fire, interrupting. Answers in ≤ 20 seconds: answer first, then one proof, then stop. Practice until nobody hesitates on:
   - Who are your competitors and why will you win?
   - How do you make money? Why that price?
   - What's real and what's mocked in the demo?
   - Where does your data come from?
   - Why you? Why now?
   - What happens if Google or a big player builds this?
   - How do you get the first 100 users?
   - What will you do with the money or prize?
   - What's your biggest risk?
   - Technical deep dive on the highlight (the owner must be able to explain the code).
4. "I don't know yet, here's how we'll find out" beats a made-up answer every time.

## 5. Rehearsal protocol

| Run | Audience | Goal |
|---|---|---|
| 1 | Team only | Fits in time, flow makes sense |
| 2 | Someone outside the team | Can they repeat the one sentence and the 3 takeaways? Where did they get lost? |
| 3 | Full setup (projector, clicker, phone mirror), standing | Nothing technical surprises us |
| 4+ | Record on video and watch it once | Fillers, pace, body language |

Log every run in `story.md` (date, time, what broke, fix). Final checklist: under time, rubric covered, every number sourced, backup video ready, laptop and phone charged, adapters (HDMI/USB-C) packed, offline copy of the deck on a USB stick.
