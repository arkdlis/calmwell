# Sweeper

*Thinking.* "Minesweeper without the explosions. Clear the board using the numbers." The classic logic puzzle on a board of warm, drifting fog tiles. Hitting a mine doesn't end the round, every board is built to be solved without guessing, and there is no timer. Polish title: Saper.

## How to play

Clear every tile that isn't a mine. A number shows how many of the eight surrounding tiles hold mines.

| Action | Touch | Mouse | Keyboard |
| --- | --- | --- | --- |
| Clear a tile | Tap | Click | |
| Flag or unflag a mine | Hold, or tap in Mark mode | Right-click, hold, or click in Mark mode | |
| Clear around a number | Tap the number | Click or right-click the number | |
| Toggle Mark mode | **Mark** button | **Mark** button | M or F |

- Holding takes about a third of a second, and the tile fills with light while you wait. Dragging away cancels, so a slip does nothing.
- Touching a second tile before lifting the first finger counts the first tap right away.
- Clearing around a number works once the flags (and mines already hit) next to it add up to the number. A wrong flag can therefore lead you onto a mine.
- A tap that can't do anything answers with a soft tick.

**Begin** on the intro screen fades the board in and starts the sound. Tapping the title in the top bar returns to the intro.

## Mechanics

- **Safe opening.** Mines are placed only after the first tap, never on that tile or its neighbours, so every board starts with an open patch. Flags can't be placed before it.
- **No guessing.** Boards are checked to be solvable by logic from the first tap. If a suitable layout is hard to find, the game thins out the mines.
- **Mines are forgiving.** A hit mine stays on the board as a marked tile, a gentle message says to keep going, and play continues. It counts as a known mine from then on. The only cost is that the board no longer counts as "no mines hit".
- **Board size fits the screen.** Tiles stay big enough to tap, so a phone gets a smaller board (around 8 × 16) and a desktop a larger one (around 22 × 11). Rotating the device turns the same board rather than replacing it.
- **Gentle ramp.** Mines cover 13% of the first board and a little more on each one after, levelling off at 17% from the eleventh.
- **Endless.** A cleared board reveals its remaining mines, holds for a few seconds, fades out and gives way to the next one. There are no choices to make in between.

## Features

- **Top bar:** back to the launcher, title, board number, mines still unflagged (◌), the Mark toggle and settings.
- **Message line** at the bottom: the opening prompt, mine hits, board clears (with its own line for a board with no mines hit) and new boards. It dims after a few seconds. The wording is deliberately reassuring.
- **Record:** the intro screen shows total boards cleared and how many of those had no mines hit. This is all that is saved; an unfinished board and the board number start over on each visit.
- **Settings:** the shared Calmwell menu (haptics, sound, volumes, language, reset progress).
- **Haptics:** on supporting phones, light taps for clearing and flagging, a stronger buzz for a mine and a short pattern for a cleared board.
- **Languages:** English and Polish.

## Look

The whole screen is one dithered, grainy picture in the Calmwell night, ember, glow and cream palette, with a vignette. Slow rings of fog drift across the board and spill softly past its edges.

- **Hidden tiles** are rounded windows onto the bright, moving fog.
- **Cleared tiles** settle into quiet dark squares with a brief flash. Higher numbers have a warmer core, and each number has its own soft colour.
- **Cascades** spread outward from the tapped tile in a quick wave.
- **Flags** are a dark dot ringed in light. **Hit mines** are dark pits with a slowly pulsing ember ring.
- **The fog calms as you progress**, becoming less turbulent as more of the board is cleared.
- A mine hit sends a ripple through the fog, as does a large opening (more faintly). Clearing the board sends out a ring of light.

With reduced motion turned on, the fog holds still, there are no ripples or ring of light, tiles in a cascade clear all at once, and board transitions are shorter.

Text is IBM Plex Sans light, with a thin bar at the top and the message line at the bottom, leaving the rest to the board.

## Sound

Soft, reverberant tones over the shared ambient bed of drifting wind and a low breathing hum. Playing makes a loose melody, so progress sounds pleasant and mistakes don't sound like punishment.

- **Single tile:** one bell-like note, wandering a step or two up or down a G lydian scale from the last.
- **Cascade:** a rising run of up to six notes, longer for bigger openings, moving across the stereo field.
- **Flag:** a short wooden-sounding tick with a downward blip and a quiet note; removing it is a lighter tick.
- **Mine:** a low, slightly dissonant swell that fades over a few seconds, with no bang. The melody drops lower afterwards.
- **Board clear:** a slow rising chord over a deep root.

The bed follows the Ambient volume; everything you trigger follows Effects.
