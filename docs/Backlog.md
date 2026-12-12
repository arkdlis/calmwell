# Backlog

The plan for the playtest notes in [Feedback.md](Feedback.md). Feedback.md stays as written; progress is tracked here.

## How to run it

- **Batch:** several small, clear changes in one agent run, still **one commit per game** so any of them can be reverted alone.
- **Solo:** its own run and its own commit(s). New mechanics, shared code, or anything that needs your eye before it stays.
- **Prototype:** try variants on a branch or a scratch page, pick one, then build it as Solo.
- Sizes: S (a few lines), M (one feature in one file), L (design and several iterations).
- An item with an open question (**Q**) isn't started until the question is answered in [Decisions](#decisions).
- Every run updates the game's design doc (and the design system if conventions change).
- Run items that touch `src/shared/` or `src/index.html` one at a time.
- Pushing to `main` deploys, so push a Solo item after trying it on a tablet or phone.

## Order

| Step | What | Why here |
| --- | --- | --- |
| 0 | Answer [Decisions](#decisions) for steps 1–3 | Unblocks everything early |
| 1 | Quick wins (batches A, B) | Low risk, clears much of the list |
| 2 | Shared behaviour: menus, message line | Later work builds on it |
| 3 | Polish the six curated games (batches C, D) | Most visible quality gain |
| 4 | Launcher | Self-contained; needs a prototype |
| 5 | Big features, one at a time | Each needs scoping and playtesting |
| 6 | Message audit, then copy and Polish review | Last, so text is reviewed once |
| 7 | Experimental games | Lowest priority |

## Step 1: quick wins

### Batch A: smaller games (one run, a commit per game)

- [ ] **Nonogram** (S): remove the solved counter. Keep resuming the last size, level and puzzle.
- [ ] **Sweeper** (S): save nothing; no level or board counter. **Q1**
- [ ] **Chain → Chains** (S): rename in both languages; save nothing. The folder and id stay `chain`. **Q1**
- [ ] **Breakout** (S): no round or streak count, save nothing, wider gap between brick rows. **Q1, Q2**
- [ ] **Resonance** (S): save nothing, so every visit starts at the beginning. **Q1**
- [ ] **Threads** (M): make the orb colours clearly different at full board size, and calm the moving reflection so the patterns read. Check with a 12×12 board on a tablet.

Shared to all: no stats left on the intro, and no "Reset progress" in the menu where nothing is saved (a small change in `calmwell.js`, its own commit, first).

### Batch B: one-liners

- [ ] Default ambient volume 30% (now 50%). Devices with a saved setting keep theirs.
- [ ] Umbra: kind "Listening" → "Thinking", and its place in the launcher order.
- [ ] Soar: remove the eagle from the launcher preview; keep it on the icon.
- [ ] Breath: remove the minutes and sessions total; keep saving settings only.

## Step 2: shared behaviour (Solo)

- [ ] **Menus close on a second press of their button** (S–M). Settings is the reference. Audit every menu, dropdown and sheet: Loom (view, sound, grow, part, FX, song), Nonogram size, Grove plant menu, How to play, Ripples Timing.
- [ ] **Message line in three phases** (M): full (up to 4 s) → dimmed (up to 4 s) → hidden. Each page has its own `say()`, so move one version into `calmwell.js`. Lines that must stay (a goal or turn state) are marked as persistent. Behaviour only; dropping or rewording messages is step 6.

## Step 3: curated games

### Batch C: contained fixes (a commit per bullet)

- [ ] **Umbra** (M): Great Constellation figures with well-spaced stars, especially at the corners of the W; add a few randomly scattered finales. Test by finger.
- [ ] **Loom: patterns stay in sync** (M): 4-bar patterns start on bar 1, 2-bar on bars 1 and 3. Check Keep, which currently starts a loop in phase with your take. Do this before scenes.
- [ ] **Loom: Pads/Steps switch stays under the finger** (S–M): reproduce first, then fix.
- [ ] **Loom: mute button under each volume slider** in Create (S).
- [ ] **Loom: sounds** (S): softer lead synth, choir clearly different from warm pad, quieter slap in soft kit. **Q3**
- [ ] **Ripples:** fix the missing count-in after "Breathe" from [bugs.md](bugs.md) (S).

### Batch D: sound, tuned by ear (Solo per game, expect 2–3 rounds)

- [ ] **Duets mix** (M): partner percussion clearer, its melodic notes quieter or off in Practice, more resonance or reverb on the drums. Fix the count-in name from [bugs.md](bugs.md) in the same run.
- [ ] **Duets grooves** (M, separate commit): grooves that sound like parts of one piece; C as B with flipped pads and the second note on the beat; all easy enough to improvise over. **Q4**
- [ ] **Mandala: quieter swipe chimes** (S).

## Step 4: launcher (Prototype, then Solo)

- [ ] **Room to grow the library** (L). **Q5**
  - Proposed: the top bar holds the six curated games plus an "All games" button. It opens a sheet with one row per category, using the same icons.
  - Swipe and arrows cycle the six only. A game picked from the sheet shows as a temporary seventh, so you can still read about it and press Enter.
  - Categories after Umbra moves: Practice 1, Making 2, Listening 3, Thinking 6, Arcade 2. They hold up; revisit if Thinking keeps growing.
  - Done when: it works on a tablet both ways up and at 360 px wide, with keys and swipe.

## Step 5: big features (one Solo run each)

In suggested order. Each starts with a short written spec you approve.

1. - [ ] **Mandala gestures** (Prototype, M): swipe and hold without the opening drum note, plus a **Hold** toggle that stops the loop fading and blocks new notes. **Q6**
2. - [ ] **Loom: copy a pattern** (M): "Copy from" (A–D of the same instrument) next to "Grow new pattern" on an empty slot.
3. - [ ] **Loom: smarter Kindle** (M): sounds chosen to fit the mood; Rekindle starts from the current song's mood, metre and pace.
4. - [ ] **Loom: scenes** (L): one A–D switch for all instruments, in every view. **Q7**
5. - [ ] **Soar: combos** (L): replace points with a combo from dives, thermals, streams and arches; save only the best combo. **Q8**
6. - [ ] **Ripples: modes and progression** (L), as three commits: (a) levels and progression, with Start over or Continue, and the current stats removed; (b) Weave as its own mode, with left / right / both / swapped, more polyrhythms and endless playalong; (c) Phases, a Steve Reich style mode. **Q9**
7. - [ ] **Grove** (L), in this order, playtesting between each: **Q10**
   - [ ] New goal: take the third row and clear every rival; the middle row is a buffer.
   - [ ] Onboarding levels that unlock trees, remembered so a replay can skip them; no row counter.
   - [ ] Balance: a fair start on each new stage; optional "Heart warm up" help.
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

## Decisions

Each has a proposed answer. Write yours after the arrow, or "ok".

- **Q1. What does "no storage" cover?** Proposed: no progress, records or unfinished rounds; shared settings (sound, language, haptics) stay. For Resonance this also resets discovered patterns and the difficulty ramp on every visit. →
- **Q2. Breakout.** "Row or streak count" means the round number and streak? "Gap by two bricks" means two brick heights of extra space between rows? For the full-row reward: do TNT and chain blasts count, or only the ball? Proposed: yes; yes; anything the ball set off counts. →
- **Q3. Which "soft drums" slap?** Proposed: the Soft kit in Loom. →
- **Q4. Groove C.** Is "B with flipped pads" a mirror of the pads (low ↔ high), and which note moves to the beat? Proposed: the agent offers two or three patterns to play, you pick. →
- **Q5. Launcher.** Are the six (Breath, Loom, Ripples, Soar, Grove, Umbra) on top, in that order, with the sheet as above? Proposed: prototype it, plus an expanding-row variant if the sheet feels heavy. →
- **Q6. Mandala.** Proposed: the drum sounds when a tap is released, so movement or holding can choose another voice first. This delays taps slightly; if it feels sluggish, the fallback is an instrument switch in the top bar. →
- **Q7. Loom scenes.** Proposed: the switch waits for the longest playing pattern to finish, then changes all; an instrument with an empty slot goes silent; single slots can still be changed on their own. This revises the "no scenes" principle in [Loom.md](game-design/Loom.md). →
- **Q8. Soar.** Proposed: combos, no air targets yet. A combo ends after 3 s without an event; a dive counts only past a minimum height lost and speed gained; flying a whole arch row pays extra; speed multiplies. The formula comes in the spec. →
- **Q9. Ripples.** What is a "level"? Today phrases get harder with a lifetime total and there are no levels. Proposed: a level is a numbered round with fixed difficulty, saved per mode (Echo, Weave, Phases); the current stage fading becomes part of the level curve. Where does Keep going live? Proposed: inside Echo. →
- **Q10. Grove.**
  - After winning, does the old third row become the new home row? Proposed: yes, every match starts from the same clean shape.
  - There is no way to lose today, and a 30 s **Rally** already helps when you're badly outnumbered. Should Heart warm up replace it? Proposed: yes, offered as a button, never automatic.
  - Do unlocked trees stay unlocked on a replay? Today every journey relearns them. Proposed: they stay, with an option to replay the onboarding.
  - →
