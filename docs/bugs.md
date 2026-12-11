# Potential bugs

Found by reading the code. None have been reproduced, so confirm each one before fixing. Remove an entry once it's fixed or ruled out.

## Breath
- [ ] After Begin, focus likely stays on the hidden Begin button, so pressing Enter restarts the session without recording the practice time.
- [ ] Minor: if the last paced breath ends well before the release phase, its phase word stays on screen until "Breathe normally".

## Loom
- [ ] "Reset progress" removes only the current-song pointer (`calmwell:loom`). Saved songs (`calmwell:loom:1`–`8`), `loom-prefs` and `loom-ui` survive.
- [ ] The Polish page likely shows "Loom" and "Making" instead of "Krosno" and "Tworzenie": the page's English dictionary defines `game.loom.name` and `.kind` and is looked up before the shared Polish one.
- [ ] Help text and the FX hint say "higher is more", but Muffle works the other way round.

## Soar
- [ ] The arch bell's stereo pan is mirrored: an arch on the right sounds on the left.
- [ ] A second wing beat 0.6–0.8 s after the first restarts the lift curve, so lift drops to zero before rising again.

## Duets
- [ ] Recording again within about 10 bars of an earlier take instantly replays the old take.
- [ ] Your groove → Warm up → Start the groove announces Groove A but resumes the recorded or recording state.
- [ ] Minor: if the first recorded note comes after about mid-bar, there is an extra "Play a bar to record it" bar before playback starts.

## Umbra
- [ ] If you link a whole figure, keep holding and drift away for about 1 s, it counts as complete but also gets the broken-thread sand and hiss.
- [ ] The ambient volume setting doesn't control the music's reverb tail, which returns on the effects bus.

## Grove
- [ ] If Lure was learned in the previous journey, starting a new one gives row 2 no rival Lure and then wipes the unlock, so Lure can't be learned in that journey.
- [ ] Seeds stored in Brambles apparently can't be sent out; they only emerge to defend.

## Mandala
- [ ] All singing shares one voice: a returning looped chant, or a second finger lifting, can cut off or change the vowel of a note you're still holding.
- [ ] Minor: after rotating or resizing, looped notes light up at their old screen positions (pitch is unaffected).

## Ripples
- [ ] Timing tap-along judges after about 5 of its 8 beats, while the drum is still playing, and ignores later taps.
- [ ] Pausing during Keep going or Weave restarts the round's bars but keeps the old marks, so the progress dots drift and the verdict counts both attempts.
- [ ] After Ready, the countdown says "Listen in 2" even when a resumed Keep going round goes straight to "Play along" (with no pickup click).
- [ ] At the end of a round the countdown says "Listen in 2", but a "Breathe" bar follows.
- [ ] Every second Echo round may open with "This phrase is longer" when it isn't.

## Resonance
- [ ] Markers for discovered notes never appear on the pitch strip: the tick list is collected before the ticks are created.
- [ ] If the tab is hidden when a delayed step fires (about 3 s after Begin, or 6–7 s after finding a note), the next note never comes until a reload.
- [ ] Pressing Shift while holding A or D, then releasing the letter, leaves the pitch sliding.
- [ ] Rare: hold time lingers after leaving a note, so if it becomes the target soon after, just passing near it counts as found.

## Nonogram
- [ ] After a solve, tapping another size or level doesn't move the highlight, and picking a level after a size reverts the size, so Next can start an unexpected puzzle.
- [ ] Unlikely (slow devices): a saved Deep or Steady puzzle can reload as a different picture with your old squares on it, because generation has a time cutoff and only the seed is saved.

## Sweeper
- [ ] In Polish, the top-bar counter reads "zostało" (remaining) after a board is cleared, where English reads "clear".
- [ ] Reduced motion is ignored: fog, ripples and cascades still animate.
- [ ] Touching a second tile before lifting the first finger drops the first tap; holding the second flags the first.
- [ ] Rare: if no solvable layout is found within 900 ms, the board may need guessing.

## Chain
- [ ] Closing a loop doesn't draw the ribbon's last segment, so the loop looks open.
- [ ] While a loop is closed, every orb of that colour shimmers, but release clears only the orbs around the loop.

## Threads
- [ ] Minor: redrawing from partway along a thread into a blocked square shortens the thread, but the screen doesn't update until the next move or release.

## Breakout
- [ ] The English How to play describes a "waves" pickup that never drops, and an outdated Ghost duration. The Polish text is correct.
- [ ] Rotating or sharply resizing mid-game can make the lower bricks vanish at once.
- [ ] Minor: leaving the page can lose the last couple of seconds from the saved best streak.
