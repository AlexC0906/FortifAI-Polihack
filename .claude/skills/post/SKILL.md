---
name: post
description: Write social media posts that promote the startup and team at each milestone (build in public) — LinkedIn, Instagram, TikTok — with hook, story, proof, visual plan and calendar. Use for "make a post", LinkedIn post, Instagram carousel, TikTok/Reel script, announcing a result, or planning content.
---

# Post

Output: drafts and calendar rows in `docs/social/posts.md`; media plan for `docs/social/media/`. If the repo isn't available, output the drafts as text.

## Step 1 — Moment, audience, platform

Post at every milestone: kickoff · the problem insight (a surprising number or interview story) · first working demo · design reveal · behind the scenes / a hard problem solved · the event · the result · launch.

| Platform | Who it reaches | Best for |
|---|---|---|
| LinkedIn | judges, mentors, recruiters, partners, investors | the team's story, lessons, results |
| Instagram / TikTok | end users (consumer apps) | the product in action, short vertical video, carousels |

One post = one platform first. Adapt for others; don't copy-paste.

## Step 2 — Write it

Read `docs/memory/brand.md` (voice) and `docs/memory/now.md` (what actually happened).

- **Hook (first line):** specific and concrete — a number, a moment, a contrast, a result. It must be true to the rest of the post. No clickbait.
- **Story:** what was (the problem / the struggle) → what changed (what we built, learned or decided). One idea per post.
- **Proof:** a real screenshot, short screen recording, photo of the team working, or a sourced number (`E#`).
- **Takeaway:** one thing the reader learns.
- **CTA:** soft — try it, follow the journey, comment with their experience.
- Short lines, white space, max 3–5 relevant hashtags, tag teammates and organizers.

Run the `psychology` skill on the hook and the visual (curiosity gap, concreteness, social proof only if true).

If available, use `anthropic-skills:hook-writer`, `carousel-writer` or `short-form-video-script` for the matching format.

## Step 3 — Formats

- **Text + image (LinkedIn):** 120–250 words, one strong image.
- **Carousel:** cover slide = the hook; 5–8 slides, one idea each; last slide = takeaway + CTA; brand colors and fonts.
- **Short vertical video (15–40 s):** first 2 seconds show the payoff or the pain; on-screen text for sound-off viewing; real product footage over stock; end on the product.
- **Trends:** reuse a trending *format* or sound only if our message fits it naturally. The message stays ours.

## Step 4 — Truth and team rules

- Every number has an `E#` in `docs/research/evidence.md`. No invented users, results, partners or "we're changing the industry".
- Credit the team by name and role. Personal achievements are claimed only by the person who did them.
- Nothing is posted without the owner's approval (status `approved` in `posts.md`).

## Step 5 — Log and learn

Add the draft to `docs/social/posts.md` (status `draft`) and a calendar row. After posting: add the link, and 2–3 days later the numbers and one lesson in "What worked". Each teammate reshares with their own angle (what *they* built or learned).
