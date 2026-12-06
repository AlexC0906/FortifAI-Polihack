# Now — Polihack

> Rewritten (not appended) at every sync and at the end of every work session. Max 40 lines.
> Last update: 2026-12-06 14:55 by Alex (team lead) with Claude, Coleg 3 role

## Phase
4 Pitch. Feature freeze held: only fixes, wording and rehearsals. Product name FortifAI everywhere the jury looks (D-020). FortifAI tests and recommends; it runs no live Guard (D-024).

## Sprint goal
The 5-minute technical demo from buttons (keys 1–6, D-023/D-025): Start attack → Auto-closed in ~2 s, 37 mailboxes → Why fooled → Traffic → All attacks 19/60 → Release check (fix 1, fix 2) → Non-email replay → Report. Every number on screen = a V# in evidence.md.

## Done since last sync
- Demo verified on main with the live model: P05 Auto-closed (37 recipients), ×10 with a seed 10/10, fix 2 ON holds P05/P04/P07 (LLM01) and closes L01 correctly; Reset demo READY.
- Bug fixed: Replay the saved result keeps who held each email (23bbef2).
- Wording per D-024: screen 1 and the CISO report say "fix 2: a check before closing", not "FortifAI Guard" (88cc059, ff7927c).
- No visible VIGIL left: screens, report, replays (case-insensitive filter, e636bb0), backend logs, READMEs.
- GitHub cleaned: 83 merged or empty branches deleted (93 → 12).
- Closing slide QR (D-029/D-030): `docs/design/assets/fortifai-contact-qr.png` → fortifai-contact.vercel.app (redeploys on every push to main); the old gh-pages copy is no longer the target.

## In progress (who → what → task ID)
- Alex → timed rehearsal T77; scan the closing QR from a phone once.
- Coleg 4 → merge main into feat/T86-team-pitch (4 conflicts) and open the PR: final deck `Cybersecurity_LowCortisol` must be on main (Art. 6.9).
- Coleg 2 → feat/T87-connect stays off main unless the rehearsal puts it in the demo.
- Coleg 3 → backend on the demo laptop; Reset demo before going on stage.

## Blockers / decisions needed
- T22/T72: second human label check not done; on stage say "on our set".

## Next 3 moves
1. Coleg 4 opens the T86 PR; Alex approves the merge.
2. Full timed rehearsal on main (target 3:35 demo + 1:25 Q&A).
3. Scan the closing QR on a phone, then a last screen pass.

## Risk to the deadline
Low on code (verified, frozen). Remaining risk: no timed 4-person rehearsal yet, and the deck not yet on main.
