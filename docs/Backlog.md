# Backlog

The plan for the playtest notes in [Feedback.md](Feedback.md). Feedback.md stays as written; progress is tracked here.

## How to run it

- **Batch:** several small, clear changes in one agent run, still **one commit per game** so any of them can be reverted alone.
- **Solo:** its own run and its own commit(s). New mechanics, shared code, or anything that needs your eye before it stays.
- **Prototype:** try variants on a branch or a scratch page, pick one, then build it as Solo.
- Sizes: S (a few lines), M (one feature in one file), L (design and several iterations).
- Every run updates the game's design doc (and the design system if conventions change).
- Run items that touch `src/shared/` or `src/index.html` one at a time.
- Pushing to `main` deploys, so push a Solo item after trying it on a tablet or phone.

## Order

| Step | What | Why here |
| --- | --- | --- |
| 1 | Quick wins (batches A, B) | Low risk, clears much of the list |
| 2 | Shared behaviour: menus, message line | Later work builds on it |
| 3 | Polish the six curated games (batches C, D) | Most visible quality gain |
| 4 | Launcher | Self-contained; needs a prototype |
| 5 | Big features, one at a time | Each needs scoping and playtesting |
| 6 | Message audit, then copy and Polish review | Last, so text is reviewed once |
| 7 | Experimental games | Lowest priority |

## Step 1: quick wins

### Batch A: smaller games (one run)

"Save nothing" means no progression, scores, records or unfinished rounds. Shared settings (sound, language, haptics) stay.

- [x] **Nonogram** (S): remove the solved counter. Keep resuming the last size, level and puzzle.
- [x] **Sweeper** (S): save nothing; no level or board counter.
- [x] **Chain → Chains** (S): rename in both languages; save nothing. The folder and id stay `chain`.
- [x] **Breakout** (S): remove the round number and streak; save nothing; add two brick heights of space between rows. Add a special effect for clearing a whole pattern, counting anything the ball set off (blasts included); a pattern that loses a brick at the threshold line no longer counts.
- [x] **Resonance** (S): save nothing, so discovered patterns and the difficulty ramp restart on every visit.
- [x] **Threads** (M): make the orb colours clearly different at full board size - maybe add a star sign on top of repeated colors (borrow shapes from Umbra game)? Check with a 12×12 board on a tablet.

Shared to all: no stats left on the intro, and no "Reset progress" in the menu where nothing is saved (a small change in `calmwell.js`, its own commit, first).

### Batch B: one-liners

- [x] Default ambient volume 30% (now 50%). Devices with a saved setting keep theirs.
- [x] Umbra: kind "Listening" → "Thinking", and its place in the launcher order.
- [x] Soar: remove the eagle from the launcher preview; keep it on the icon.
- [x] Breath: remove the minutes and sessions total; keep saving settings only.

## Step 2: shared behaviour (Solo)

- [x] **Menus close on a second press of their button** (S–M). Settings is the reference. Audit every menu, dropdown and sheet: Loom (view, sound, grow, part, FX, song), Nonogram size, Grove plant menu, How to play, Ripples Timing.
- [x] **Message line in three phases** (M): full (up to 4 s) → dimmed (up to 4 s) → hidden. Each page has its own `say()`, so move one version into `calmwell.js`. Lines that must stay (a goal or turn state) are marked as persistent. Behaviour only; dropping or rewording messages is step 6.

## Step 3: curated games

### Batch C: contained fixes (a commit per bullet)

- [x] **Umbra** (M): Great Constellation figures with well-spaced stars, especially at the corners of the W; add a few randomly scattered finales.
- [x] **Loom: patterns stay in sync** (M): 4-bar patterns start on bar 1, 2-bar on bars 1 and 3. Check Keep, which currently starts a loop in phase with your take. Do this before scenes.
- [x] **Loom: Pads/Steps switch stays under the finger** (S–M): reproduce first, then fix.
- [x] **Loom: mute button under each volume slider** in Create (S).
- [x] **Loom: sounds** (S): softer lead synth,  softer lower and more harmonic pluck bass, quieter slap in the Soft kit.
- [x] **Ripples: remove records** (S): "in time" in the top bar, and phrases echoed and longest streak on the intro. The round number and today's saved progression stay.
- [x] **Ripples:** fix the missing count-in after "Breathe" from [bugs.md](bugs.md) (S). Ruled out: the countdown and click play as they should, so no code change.

### Batch D: sound, tuned by ear (Solo per game, expect 2–3 rounds)

- [x] **Duets mix** (M): partner percussion clearer, its melodic notes quieter or off in Practice, more resonance or reverb on the drums. Fix the count-in name from [bugs.md](bugs.md) in the same run.
- [x] **Duets grooves** (M, separate commit): grooves that sound like parts of one piece; C as B with flipped pads and the second note on the beat; all easy enough to improvise over. The agent proposes a few patterns, you test them, and we iterate.
- [x] **Mandala: quieter swipe chimes** (S).

## Step 4: launcher (Prototype, then Solo)

- [ ] **Room to grow the library** (L). Built; waiting for your check on a tablet and a phone.
  - A line of categories over the tile row: Featured (Breath, Loom, Ripples, Soar, Grove, Umbra, Nonogram, Sweeper), Music, Puzzles, Arcade. The row shows one category at a time; no menu, no "All".
  - Arrows and swipe run through all categories as one loop, moving on to the next category at the end of a row; ↑ ↓ change category. The kind above the name links from Featured to the game's own category.
  - Breath keeps the Practice kind but has no category of its own, only Featured. The launcher remembers the last game and category.
  - Done when: it works on a tablet both ways up and at 360 px wide, with keys and swipe.

## Step 5: big features (one Solo run each)

In suggested order. Each starts with a short written (in chat) spec you approve.

1. - [x] **Mandala gestures** (Prototype, M): swipe and hold without the opening drum note, plus a **Hold** toggle that stops the loop fading and blocks new notes. Try the drum sounding on release and judge by feel; the fallback is an instrument switch in the top bar.
2. - [x] **Loom: copy a pattern** (M): "Copy from" (A–D of the same instrument) next to "Grow new pattern" on an empty slot.
3. - [x] **Loom: smarter Kindle** (M): sounds chosen to fit the mood; Rekindle starts from the current song's mood, metre and pace.
4. - [x] **Loom: scenes** (L): one A–D switch for all instruments, in every view. The switch waits for the longest playing pattern to finish, then changes all; an empty slot goes silent; single slots can still be changed on their own.
5. - [x] **Soar: combos** (L): replace points with a combo from dives, thermals, streams and arches; save only the best combo. A combo ends after 3 s without an event; a dive counts only past a minimum height lost and speed gained; a whole arch row pays extra; speed multiplies. No air targets yet. The formula comes in the spec.
6. - [ ] **Ripples: modes and progression** (L), as three commits: (a) a mode choice with Continue or Start over, each mode saving its own progression, which works as it does today (Keep going stays with Echo); (b) Weave as its own mode, with left / right / both / swapped, more polyrhythms and endless playalong; (c) Phases, a Steve Reich style mode.
7. - [ ] **Grove** (L), in this order, playtesting between each:
   - [ ] New goal: take the third row and clear every rival; the middle row is a buffer. After a win the third row becomes the new home row, so every match starts from the same shape.
   - [ ] Onboarding levels that unlock trees, shown only to introduce each type gradually: unlocked trees stay unlocked on a replay, with an option to replay the onboarding. No row counter.
   - [ ] Balance: a fair start on each new stage; "Heart warm up" evolves Rally and replaces it; it is offered as a button, never automatic.
   - [ ] Tree usefulness and synergies, so each rival layout reads as a puzzle.
   - [ ] Check that seed counts stay bounded on a level left running (the design says island caps and fading do this).

## Step 6: words (Solo, two runs)

- [ ] **Message audit** (M): a table of every in-game message with keep, reword or drop. You approve it, then it's applied.
- [ ] **Copy and Polish review** (M–L): descriptions, How to play and labels, rewritten to sound natural in Polish. Review as an English / Polish table before applying.

## Step 7: experiments and research

- [ ] **Breath visual** (Prototype, M): a few alternatives for the central light.
- [ ] **Resonance and Duets clarity** (scope first): both can confuse a new player. Watch someone try them before changing anything.

### Yours to do (no agent needed)

- [ ] **Breath:** full sessions with real users. Are the plans right? Is the sound distracting? With eyes closed, is any instruction missed?
- [ ] **Grove:** play several journeys before and after each step 5 change.
- [ ] Listen to Loom, Duets and Mandala sound changes on a tablet and a phone.
