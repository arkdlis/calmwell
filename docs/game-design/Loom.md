# Loom

**Kind: Music** (Polish: Muzyka; the game is "Krosno" on the Polish launcher).

A small loop-based music room: five instruments around a turning wheel, lit as if by a fire. One press starts a whole song, you play over it and keep what you like, then mix it live or jam along on a real instrument. It is a toy more than a DAW: composing should feel effortless and always sound good, while still being an act of control and discovery. The other Calmwell music games train hearing and rhythm or make soundscapes; this one gives creative control.

## Design principles

- **Fixed roles.** Drums, Bass, Chords, Arp and Lead each have their own register and character, so no two compete.
- **Harmony leads.** The Chords track sets the current chord and Bass and Arp follow it, so changing one chord reharmonises the song and nothing clashes.
- **Always on the grid and in the scale.** Notes snap to 16ths; there are no wrong pitches.
- **No blank page.** Kindle writes a complete song to start from.
- **Dialled, not rolled.** Generated patterns come from numbered seeds, so turning the dial back returns what you heard.
- **Few controls, good ranges.** Each instrument has three sounds, one tone control and a level. Every setting sounds good.
- **Performing is the arrangement.** There is no song timeline: you set up patterns, then play the song by switching slots and scenes and mixing them.

## The song

- **Mood** (all rooted on G by default, to sit with the Calmwell hum): Ember (Lydian), Day (major), Dusk (Dorian), Night (minor). Changing it moves every note and chord with it.
- **Metre:** 4/4, or 6/4 felt as two groups of three, which suits triads and three-note figures. Changing it keeps notes on their steps; anything past four bars is cut.
- **Tempo:** 60 to 120 BPM in steps of 4 (default 84).
- **Key:** the whole song except drums can be moved up to six semitones down or five up. The control shows how many sharps or flats result, and **Easy key** picks the key with none. This is for playing along on a real instrument.

## Instruments

| Track | Sounds (first is default) | Tone control | Pads |
| --- | --- | --- | --- |
| Drums | Hand drum, Soft kit, Wood | Body: tight and dry to round and roomy | 8 hits |
| Bass | Round, Pluck, Hum | Warmth: dark and short to open and long | 8 notes of the current chord |
| Chords | Warm pad, Felt keys, Choir | Bloom: close and slow to wide and bright | 8 chords |
| Arp | Tongue drum, Kalimba, Glass | Shimmer: plain to octave ghost and echo | 8 notes of the current chord |
| Lead | Reed, Soft lead, Chime | Air: pure to breathy, longer tail | 16 scale notes (8 with Low/High on phones) |

- Pads show the actual note or chord they will play; Bass and Arp names change with the chord.
- Chords are curated per mood (each with a colour such as maj7, add9 or sus; no diminished chord), and are voiced automatically to sit close to the previous one, so any order sounds smooth. A pattern holds at most one chord per beat.
- Arp is deliberately quiet: a high, rhythmic background part.
- The room's ambient hum follows the current chord's root.

## Patterns

Each track has four slots, **A to D**, each 1, 2 or 4 bars. Tapping the playing one stops the track at the next bar. While stopped, changes are immediate.

All loops share one four-bar cycle, so patterns stay in step: a tapped slot waits for the bar its length starts on (any bar for 1, bar 1 or 3 for 2, bar 1 for 4), pulsing until then, and the message line names the bar if it isn't the next one. Grow and Steps on a silent track are heard from the next bar, already in step. Kindle starts a new cycle.

**Scenes:** an **All** column (in Create's stations, as a sixth Mix strip and in Jam's Patterns drawer) switches every instrument to the same letter at once. While playing it waits for the bar where every pattern, playing or coming in, starts over together (usually bar 1 of the cycle), pulsing until then, and then changes them all on that bar; an instrument with that slot empty goes quiet. Each instrument's selected slot follows at once. Picking one instrument's slot while a scene waits takes it out of the scene; picking the waiting letter again calls the scene off. A letter is lit when every instrument is on it, or quiet with that slot empty. Stopped, it changes at once. Scenes are performance: not undone, nothing extra saved.

## Three views

Create, Mix and Jam are three views of the same song and transport, switched from a menu in the top bar without stopping playback.

### Create: write patterns

The wheel and the five instruments (name, slots A to D, volume fader with a mute button under it), with a **bench** for the selected instrument: sound chooser, **Bars** (Auto, 1, 2, 4), **Clear**, and **Pads / Steps**.

- **Pads:** play live; sliding across pads plays each one. Notes the pattern plays glow softly on their pads, distinct from your own presses.
- **Keep:** you don't arm recording. Play while the song runs, and if you liked it, press Keep (it glows when there is something to keep). It *overdubs* into the selected slot and plays at once. Notes stay on the bars of the cycle you played them on, so a phrase begun on bar 3 sits in the second half of a 4-bar pattern. On an empty slot with Bars on Auto it picks 1, 2 or 4 bars from the phrase. It remembers up to the last four bars played on the current instrument; a full bar of silence or switching instrument starts a fresh take. **Fresh** forgets it by hand; it shows only while there is something to forget.
- **Clear** is held briefly, to avoid accidents; it empties the slot and returns Bars to Auto. To replace a pattern, Clear and Keep again.
- **Steps:** a grid for placing notes by hand: tap to add or remove, hold to accent. Longer patterns are paged by bar, and the page follows playback.
- **Grow new pattern** (in Steps) writes a pattern if the slot has no grown one and opens a **Seed** dial and **Density** slider. Each click of the dial is another variation; Density thins or fills the same idea.
- **Copy from** (in Steps, beside Grow, on an empty slot) copies another slot of the same instrument, A to D, with its seed, so Grow's dial goes on varying the copy. A Bars already set on the empty slot wins.

Generators are musical templates with seeded variation, with separate material for 4/4 and 6/4: drum grooves; progressions picked per mood; bass that follows the kick and walks into chord changes; arp shapes; and a lead that states a motif, answers it and returns, resting and landing on chord tones.

### Mix: play the song

Five tall strips, each with its name (tap to mute, hold to solo) and slots, then the All column of scenes. A switch turns all strips into one of:

- **Level:** volume faders.
- **Tone:** each instrument's tone control (the only place it can be changed).
- **FX:** punch-in effects that last only while held, several fingers at once. Each strip has its own effect, or one can be set for all five.
  - **Muffle:** lower finger means more muffled; fog fills the strip from the top.
  - **Echo:** higher throws more into an echo that rings on after release.
  - **Space:** higher adds a bigger, longer reverb.
  - **Stutter:** chops on the beat; higher is faster (1/4, 1/8, 1/16).

Three master dials: **Room** (reverb), **Echo** and **Tilt** (dark to bright). Levels, tone and dials are saved with the song; mutes (shared with Create's buttons), solo and effects are performance only.

### Jam: play along

You composed the backing; now play over it on a real instrument, or on screen. A chart scrolls one part (Lead, Chords, Arp or Bass) toward a "now" line, with bar numbers, chord names and notes as bars of their real length. On wide screens it scrolls right to left past note keys on the left; in portrait, notes fall onto keys at the bottom. Letters are large, to be read from a distance.

Colour tells what to play, with no staff notation or music theory needed:

- **Warm rows:** notes of the chord now, the root brightest.
- **Cool blue light:** the next chord, flowing in over the last two beats.
- **Orb:** the note to land on at the change (the new chord's third, or its root if it has none).

Controls:

- **I'll play it** silences that part so it is yours (only while in Jam).
- The **on-screen keys** play the part's sound. **Keep** adds what you played to the part's pattern, or *replaces* it when I'll play it is on. **Fresh** and **Undo** sit beside it.
- **Patterns** opens a drawer with all five instruments' slots.
- **Key**, and **My instrument** (C, B♭, E♭, F), which rewrites note names for transposing instruments without changing the sound.
- **How** explains the colours and suggests how to start.
- Play gives a one-bar count-in.

## Starting and saving

- The intro offers **Begin**, **Start with a spark** (Kindle), **Songs** and **How to play**. With a saved song, the page opens straight into the room in the last view used; tapping the title goes back to the intro.
- **Kindle** asks three optional things, each defaulting to Any (random): mood, metre and pace (Slow 60-76, Walking 80-96, Flowing 100-120). It fills slot A on all five tracks with parts that agree, plus a busier variation in slot B so switching is rewarding at once. Mood also shapes density (Night sparse, Day full). Mood also picks the sounds, by weighted chance: Ember leans to hand drum, round bass, warm pad, tongue drum and reed; Day to soft kit, pluck, felt keys, kalimba and soft lead; Dusk to wood, pluck, felt keys, kalimba and chime; Night to hand drum, hum, choir, glass and reed. The others still come up now and then. The song starts playing; **Kindle again** tries another, or keep this one.
- There are **8 song positions**, autosaved. Kindle uses an empty one (the open one first) and asks which to overwrite when all are full. Songs can be opened, copied, deleted (with a confirming tap) or started empty.
- The **Song** sheet holds mood, metre, tempo, key, **Clear all** and **Rekindle**. Rekindle opens Kindle set to the open song's mood, metre and pace (not remembered for the next spark), keeps its key, and keeps its exact tempo while the pace stays.

## Undo

Every edit to a song can be undone, up to 100 steps; one knob or slider gesture is one step. There is no redo. Starting, stopping and switching slots are performance and aren't undone. History is not saved and resets when switching songs.

## Controls and devices

Touch-first, with multi-touch on pads and Mix strips. Landscape puts the wheel and instruments left and the bench right; portrait stacks them. Keyboard: Space plays or stops (all views); in Create, Z undoes, 1-8 and Q-I play pads, left and right arrows change instrument.

A **metronome** toggle in the top bar (a preference, not part of the song) accents the first beat. The screen stays awake while playing, and hiding the page or locking the device stops the song. English and Polish.

## Look and sound

- Calmwell's sunburnt palette over dithered, slowly drifting fog. Clean thin lines for anything you read; surfaces are lit as if by firelight that moves with the music.
- **The wheel** is a clock that turns once per bar. Its rings are the bars of the selected instrument (the first outermost), showing the pattern's notes quietly and your not-yet-kept notes brightly, so you can see what Keep will save. Chords sit on the rim; the middle names the current and next chord, the progression and the bar number.
- A soft **warmth** at the hub, with no visible flame, grows with the music and leans toward whoever just played. It flares when you Kindle, and more gently on Keep and Grow.
- Reduced-motion preference calms the animation.
- Sound is warm and gentle: hand percussion, soft bass, pads, bells and reeds, pre-mixed so any combination stays comfortable.
