# Now — Polihack

> Last update: 2026-12-06. Current product and demo state.

## Phase
Feature freeze. FortifAI tests configured AI agents and recommends fixes using synthetic cases.

## Sprint goal
Use the five-minute technical slot to explain one case, the release verdict and the measured fixes. Leave time for jury questions.

## Done since last sync
- Main includes the Report run picker and the fix that prevents fresh tests from overwriting recorded answers.
- The console has six presenter screens: Attacks, Traffic, All attacks, Release check, Non-email attacks and Report. Why fooled opens from an Attacks row.
- Official run 4575 (V115): A blocked with 19/60 missed, B and C passed. C went to human review on 12/84. A with Guard on recorded answers (V120) missed 0/60 and sent 19/84 to review.
- The 13-slide deck and its PDF are on feat/T86-team-pitch. The README and technical demo guide describe the current console.

## In progress (who → what → task ID)
- Coleg 4: align pitch and demo narration with the official run and current screens (T79/T86).
- Demo team: run the timed technical rehearsal on the stage laptop (T77).

## Blockers / decisions needed
- Stage laptop and fallback playback still need a rehearsal check.

## Next 3 moves
1. Reset the demo and confirm the official run is selected.
2. Walk screens 1–6 using the technical demo guide.
3. Verify the recorded-data fallback and leave the official report open for Q&A.

## Risk to the deadline
The stage setup and its recorded fallback are the remaining rehearsal checks.
