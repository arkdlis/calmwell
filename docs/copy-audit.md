# Copy audit (backlog section 6)

Audit only, nothing changed yet. Covers the launcher and all 9 apps: markup, in-game lines, stats, launcher data and Breath's dictionary. Suggested order: fix tone and instructions (6.2, 6.3) → intro layout (6.1) → leftovers (6.5) → translations last (6.4), so the copy is translated once, in its final form.

## The main issue: the therapist voice

Every page header has a comment like `VOICE: Calmwell's gentle corporate calm`, and the copy follows it. The result reads as the manipulative-therapist persona:

- **Launcher intro** ([index.html:609](../src/index.html#L609)): "Please, take a seat." → "Breathe in." → **"Let go of what you wanted."** → **"There. Much better."** This is the clearest leftover from the mind-control story.
- **"There. Much better."** is a success line in 8 pages. **"Stillness suits you."** (Breakout, Resonance, Sweeper), **"Nothing is lost here."** and **"That's alright. Breathe."** comment on the player, not the game.
- **"Please, take a seat."** is the intro subtitle in 6 games.
- **Ripples speaks as a character:** "*I* sing a short phrase…", "We play together, then *I* fall quiet", "I keep the squares." The launcher says "*Calmwell* plays a phrase on the pond clock."
- **Metaphors hide the rules.** In Sweeper, "fog" means tiles, "disturbances" means mines and "settle" means reveal. Breakout says "The fog keeps drifting in. Loosen what you can," while the launcher calls them bricks. Nonogram has "set small voids". Chain says "settle" for clear.

**Proposed tone:** plain, short, second person. Use the real nouns (tile, brick, row, pair, ball). Feedback lines describe what happened ("Board clear.", "No mines hit.", "New round."), not how the player feels. Some softness can stay where it explains a rule ("No hurry.", "A missed ball comes back."). Also rewrite the `VOICE:` header comments in all 10 pages, or future agent sessions will keep writing in the old tone.

## 6.1 Intro screens

**Today:** the 8 canvas games show `h1 "Calmwell"`, then "Please, take a seat." (Resonance and Ripples show their name), then Begin, then the how-to text with hard `<br>` breaks. Resonance even breaks mid-sentence: "tap the strip<br>below the plate". Breath shows "Calmwell" over "Breath". No intro shows the name the way the launcher does.

**Proposed layout** (shared in `room.css`):

```
LISTENING                ← kind label, styled like the launcher's #kind
Ripples                  ← name as h1, styled like the launcher's #name
One-line description     ← same text as the launcher's desc; keep one source for both
[Begin]  [How to play]   ← the How button only where the rules don't fit in ~3 short lines
stats · reset
```

- **Inline how-to is enough:** Mandala, Threads, Sweeper.
- **Need a How panel:** Chain, Ripples, Resonance, Breakout, Nonogram.
- Ripples already has `.panel` sections (`#how`, `#tune`); promote that pattern to `room.css` for everyone.
- Breath already keeps its settings in a side sheet. It only needs the header change.
- Ripples shows its options (Echo and keep, Weave) on the intro without explanation. Move them into its How panel.

## 6.2 Names, taglines, titles

- **The nine app names are fine.** Keep them.
- **Shared nouns collide between games.** "Thread" is the Threads mechanic, but Chain's launcher text says "Draw a thread through orbs". "Light" means the lights in Threads, the ball in Breakout ("Guide the light") and orbs in Chain ("Draw through the light"). Give each game its own noun: Chain uses orbs, Threads uses lights or dots and threads, Breakout uses the ball.
- **Chain calls the same thing "loop" and "ring".** The intro says "Close a loop", but the goal text says "Make a ring", the line says "A ring. How lovely." and the stats say "rings". Pick one.
- **Threads says "tile" in one place and "square" in another.** Launcher: "Every tile must carry one"; intro: "Every square holds a thread". Pick one.
- **"Movement" is never explained.** Chain, Breakout, Resonance and Ripples use it in lines, stats and the `no. 01` counter. Call it "round", or say it once in each how-to.
- **Stats lines differ in format:** "Best calm 3 · movements 2", "Best chain · rings · movements", "Notes found · patterns x of y · best movement", "Phrases echoed · longest run · movements", "Fields settled · perfectly still", "Weaves completed", "Solved · Gentle 3". Make the pattern consistent, e.g. `Label value · label value`, with the same word for rounds everywhere.
- **Page titles** are `Calmwell <Name>` (launcher: `Calmwell Rooms`). Optional: use `<Name> · Calmwell` so browser tabs show the game first, and `Calmwell` for the launcher.
- **"Rooms"** ("Calmwell · Rooms", "Back to rooms") is fine if you like it. It is a mild leftover of the clinic framing.
- **The WebGL fallback message has 5 variants:** "This room / This chain / This picture / These threads / Sweeper needs WebGL2 to breathe." Use one shared message, e.g. "This game needs WebGL2, which your browser doesn't support."

## 6.3 How-to text: does it match the game?

Draft copy follows each game's notes. "desc" is shared by the launcher and the intro.

### Breath
- Matches the game. The EN/PL dictionary is already done.
- Only the header needs to change (6.1).
- Polish nits:
  - "Zatrzymaj" (hold phase) vs "Pauza" (hold in the pattern editor): use one.
  - "Zaproś do zamknięcia" is awkward. Try "Zachęcaj do zamknięcia".
  - The Coherent plan reads "Równy oddech / Wolny, równy oddech", which repeats itself.
  - The EN close button says "Done" but PL says "Zamknij".
  - "Reset this plan" vs "Przywróć domyślne" differ in meaning.

### Mandala
- Accurate.
- "headphones are lovely" is fine; "Nothing ends here." can go.
- The HUD Clear button isn't mentioned.
- Draft:
  - desc: "A looping instrument. What you play comes back around and slowly fades."
  - how: "Tap for a drum, slide for chimes, hold to sing. The centre is low, the edge is high. Clear lets everything fade. Best with headphones."

### Ripples
- First-person voice throughout (see above).
- The How panel is accurate but dense: "tongue drum", "the hand comes round", "a double click leads you in, and the chant moves from oo to ah".
- **Shape names disagree.** The code comment says disc = player's drum, diamond = chime, square = Calmwell's low drum. The How panel says "I keep the squares; you play the circles", then "tap left for the diamonds, right for the circles". The launcher says "answer it with your own circles". Name the three shapes once and use those names everywhere.
- The options are unexplained:
  - "Echo and keep": on/off.
  - "Weave": one part / both parts / off.
- Draft:
  - desc: "A rhythm echo game. Listen to a short phrase, then tap it back in time."
  - How panel: Listen → Echo → Keep going on your own → Weave (two-part rhythms). Explain each option in one line and link to Timing.

### Resonance
- **Wrong:** the intro and the line "A note was sung. Tap the speaker to hear it again." ([resonance:363](../src/resonance/index.html#L363)) refer to a speaker. The button is now "Play note" with a play icon.
- The **Pattern** button (shows the target sand shape) isn't explained.
- Draft:
  - desc: "Find the note by ear. Tune the plate to match it and the sand draws its pattern."
  - how: "Play note replays the target. Slide anywhere to change the pitch, or tap the strip under the plate to jump there. Hold still on the right note and the sand settles. Pattern shows the shape you're looking for. Later rounds hide the markers."

### Nonogram
- "Hold, then swipe, to set small voids" is cryptic.
- The toolbar (Fill/Mark, Undo, Redo, Hint, Tidy) and the Gentle/Steady/Deep levels aren't mentioned.
- In-game lines like "Let those go." and "Nothing out of place." are vague.
- Draft:
  - desc: "Fill squares to reveal a hidden picture, using the numbers as clues."
  - how: "Each number is a run of filled squares in that row or column, in order, with at least one gap between runs. Tap or drag to fill. Switch to Mark (or hold, then drag) to mark squares you know are empty. Hint fills one square; Tidy clears wrong ones. Every puzzle can be solved without guessing."

### Sweeper
- The launcher and intro are pure metaphor ("Touch the fog to settle it. Numbers count the disturbances nearby").
- The intro doesn't say that hitting a mine doesn't end the round; it only costs a "perfectly still" clear.
- The HUD Mark button isn't mentioned.
- The text still says "field" everywhere: "Another field at rest", "A new field", "Fields settled", "Every field can be read". "Board" is clearer.
- Pick a plain noun for mines: "mines", or "sparks" to fit the ember look.
- Draft:
  - desc: "Minesweeper without the explosions. Clear the board using the numbers."
  - how: "Tap a tile to clear it. A number shows how many mines touch it. Hold (or switch to Mark) to flag a mine. Tap a number whose mines are all flagged to clear around it. Hitting a mine doesn't end the round. Every board can be solved without guessing."

### Chain
- Accurate but long: 5 lines, and the bloom rule has a nested parenthesis.
- Loop vs ring (see 6.2).
- The goal bar ("Settle 20 · ember", "Make a ring", "Crack 4 frost", "A chain of 9") and the colour names (ember, cream, rose, glow, plum, ash) aren't introduced. Players won't know which orb is "ash".
- Draft:
  - desc: "Drag across touching orbs of one colour to clear them. Each round has a goal."
  - How panel:
    - Clear 3 or more.
    - Close a loop to clear every orb of that colour.
    - A chain of 6 or more leaves a bloom. It matches any colour and clears the 3×3 around it, or its whole row and column from a chain of 9.
    - Frost locks an orb. Clear next to it twice to free it.
    - The goal is shown at the top.

### Threads
- **Wrong:** the intro says "Every square holds a thread" as a fact. It is actually a win condition: the game only finishes when all squares are covered ([threads:444-447](../src/threads/index.html#L444)).
- "Lay one over another to move it aside" understates what happens. Drawing over a thread cuts it, and it comes back if your drag moves off it again.
- Hint isn't mentioned.
- Draft:
  - desc: "Connect each pair of matching lights with a thread. Threads can't cross, and every square must be used."
  - how: "Drag from a light to its partner. Drawing over another thread cuts it. Hint shows one correct thread."

### Breakout
- The intro talks about "fog" and "light"; the launcher talks about "bricks". The HUD counter "calm 0" (hits in a row without losing the ball) isn't explained.
- **Nothing explains the game's systems:**
  - tough bricks (2 hits)
  - TNT (blasts the area around it)
  - crystal bricks (pass a hit on to neighbouring crystals)
  - falling pickups (extra balls and timed power-ups)
- Draft:
  - desc: "An endless, unhurried Breakout. Bounce the ball to clear the patterns; a missed ball just comes back."
  - how: "Slide anywhere to move the paddle, tap to launch. Calm counts bricks broken since the ball was last missed." The How panel lists the special bricks and pickups, one line each. Use names that match how they look.

### Launcher
- The descs need rewriting along the lines above.
- The kind labels (Practice, Listening, Thinking, Arcade) are fine.
- The reset message says "Clears saved fields, puzzles and settings…". "Fields" is a leftover; say "progress and settings".
- Settings will need a Language control (6.4).

## 6.4 English + Polish

- **What exists already:** `Calmwell.i18n` and `settings.lang`. Only Breath uses them, and it has its own EN/PL toggle on its intro. It already rewrites static markup with `data-t`.
- **What needs translating:**
  - Static markup: intro, HUD labels and titles, aria-labels, panels.
  - JS line arrays (`MINE`, `CLEAR`, `NEXT`, `MOVE`, Ripples' picks).
  - Template strings: stats, Chain's goal text with colour names, Nonogram's level names, the launcher's `ROOMS` desc/kind.
  - Roughly 20–40 strings per page.
- **Shared strings** belong in `calmwell.js` as a common dictionary that pages merge into their own: Begin, How to play, Sound, Haptics, Reset progress, Tap again to reset, Back to rooms, the WebGL message, Done/Close. `resetButton`'s default labels are hardcoded English today.
- **Polish plurals:** Breath has `plSess`. Move a generic plural helper to shared, because stats like "3 rounds" need it.
- **Language switch:** add it to the launcher's settings sheet. Keep Breath's toggle, or let it follow the shared setting only.
- **Page attributes:** set `<html lang>` and `document.title` per language.

## 6.5 Leftovers from the prototypes

- **Launcher:**
  - "Prototype: Enter opens each room's shared artifact in a new tab." ([index.html:116](../src/index.html#L116)) is no longer true.
  - Remove the `LINK` switch, the claude.ai `url:` fields in `ROOMS`, and `target="_blank"` on `#enter`, all only needed for artifact mode.
- **README:** "Built with Claude artifacts" and "the fictional mind-therapy company". Reword to match the new framing.
- **`VOICE:` header comments** in all pages (see the main section). Mandala's also names other products ("Psychedelia meets Bloom"); fine in a comment, but optional to drop.
- **Breakout:** the code comment calls the HUD streak "calm", and the UI shows "calm 0". Keep the label only if the how-to explains it.
- **Sweeper:** the "field" wording (see 6.3).
