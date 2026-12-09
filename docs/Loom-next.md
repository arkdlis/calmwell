# Calmwell Loom: prototype 2 (plan, decided 2026-12-09)

What we build after prototype 1, as decided after testing. [Loom.md](Loom.md) stays the spec for what isn't changed here.

## Where prototype 1 stands
In `src/loom/`: `theory.js` (music logic), `sound.js` (audio), `engine.js` (transport, capture, undo, save), `index.html` (page).

## Dropped
- **Wander:** not built. Something else comes here after the next round of testing.
- **Arp and strum strips:** the pads already do this (a finger swept along a row plays each pad), and strips would need multi-touch.
- **Song recording:** not built. Loom stays a toy: you set patterns, then playing the song is mixing it. Non-destructive remixing comes later.
- **Polish** (fire-lit materials, Polish strings, audio export, timing calibration, phase mode, phone load): not now.

## Fixes
| Item | Change |
| --- | --- |
| Phone Lead shows 8 of 16 rows | Pads and Steps get a Low/High toggle for Lead when only 8 rows fit |
| Stop leaves a chord ringing | `sound.stop()` releases held chord and bass voices |
| Room is a slider | A small dial in the song sheet |
| Arp reaches about C7 | Fold the top rungs down sooner |
| Two chords in one beat | The Chords track holds at most one chord per beat (Steps, Keep, loading) |
| Phone: wheel, dial, pads and steps not drawn after the last update | Find and fix |
| Haptics on pads | None on pads |

## 1. Songs sheet
- The **Song** button in the top bar (and a **Songs** button on the intro) opens a popup with two tabs: **This song** (mood, metre, tempo, Room dial, Clear all, Rekindle) and **Songs** (the switcher).
- **8 songs.** Each row: position number, mood, metre, tempo; empty positions say so. Tap to open; New on an empty position; Duplicate and Delete on a full one.
- Storage: `calmwell:loom` holds what's common (`{current}`, the position open now); each song lives in `calmwell:loom:1` … `calmwell:loom:8`. No migration from the prototype 1 save.
- Switching songs stops playback and clears Undo.
- **Kindle** fills an empty position (the current one if it is empty). If all 8 are full, a dialog asks which one to overwrite. Kindle again replaces the song it just made.

## 2. Sounds: three per track
A small button next to the instrument's name opens a popup with its three sounds. Choosing one is an undo step. A sound is rendered when first chosen, not at start. Each is level-matched and has its own two ends for the main knob.

| Track | Sounds (first is the default) |
| --- | --- |
| Drums | Hand drum (now), Soft kit, Wood |
| Bass | Round (now), Pluck, Hum |
| Chords | Warm pad (now), Felt keys, Choir |
| Arp | Tongue drum (now), Kalimba, Glass |
| Lead | Reed (clarinet-like, square-based, new default), Soft lead (gentle saw with glide), Chime (now) |

- Today arp and lead are both bell-like; the lead moves to synth and wind sounds, the chime stays as a choice.
- The arp is quieter by default: a rhythmic, high, background part that shouldn't dominate.

## 3. Kindle
- Mood shapes more than the scale: densities per track fit the mood (Night: sparse arp and lead; Day: fuller).
- After kindling, an animation fits the theme: the fire flares up and a sweep runs through the background glow. Keep and Grow get a smaller, quieter version.
- On phones the Kindle panel takes the whole screen.

## 4. Keep
- Nothing is remembered for Keep while the song is stopped.
- Keep plays the pattern at once: the bar being played becomes its first bar, so pressing Keep mid-bar continues from mid-bar. A slot that was already playing keeps its phase and takes the new notes at once.
- While playing, once you've played something, the Keep button glows to say it can be pressed.
- The Keep button is smaller, aligned to the bottom like "Grow the pattern".

## 5. Layout
- The phone layout of the bench everywhere: the instrument's name (with its sound button), then Bars, Clear and Pads/Steps, then the Tone dial with Keep or Grow, then the pads or steps.
- Portrait: half the screen for the clock and instruments, half for the bench. Dials a little smaller on tablets, so pads and steps get the room.
- Steps' bar switcher sits under the steps and always takes the same space, so the grid doesn't change height.
- The chord progression and the current bar are drawn inside the clock.

## Building it
- `sound.js` (sounds), `engine.js` + `theory.js` (songs, Keep, Kindle, chords) and `index.html` (page) in parallel, against the contract below.
- No test tooling in the repo; check logic with throwaway Node scripts and screens with headless Chrome.

### Contract between the files
- `Loom.sound.SOUNDS`: per track, ids of its three sounds: `[['hand','soft','wood'],['round','pluck','hum'],['pad','keys','choir'],['tongue','kalimba','glass'],['reed','softlead','chime']]`. The page names them (`snd.<id>`).
- `Loom.sound.setSound(track, k)` switches at once and renders on first use (returns a promise; notes before it's ready may use the default). `Loom.sound.stop()` releases held voices.
- Engine songs: `E.current` (0–7), `E.songs()` → 8 entries `{n, empty, mood, metre, bpm}` (`empty`: no patterns), `E.open(n)`, `E.newSong(n)`, `E.duplicate(from, to)`, `E.remove(n)`, `E.freeSlot()` → an empty position (the current one first) or -1, `E.kindle(prefs, again, n)` kindles into position n and opens it. Each emits `songs`; opening also emits `change` with label `open`.
- `E.keep(i)` launches at once while playing; `E.hit` captures only while playing.
