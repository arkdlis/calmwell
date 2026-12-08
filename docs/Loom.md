# Calmwell Loom: scope plan (draft v3, 2026-12-08)

Name **Loom** (Polish: Krosno). Kind: a new **Making** kind (Polish: Tworzenie). Save key `calmwell:loom`. Not built yet; the prototype starts from `claude/calmwell-starter.html`.

## The request (Arek, 2026-12-08)
A simplified DAW with a Calmwell twist. The other music games train hearing and rhythm, or make playful soundscapes; this one gives more creative control, with some surprises.
- Choose among instruments. Tap to record, or carefully arrange loop patterns.
- Switch patterns on each track to build an arrangement. Save arrangements in local storage.
- Reuse the existing sound library (pads, hums, percussion, chimes, tongue drum, hand drum), and add what's missing: synths and bass.
- Inspirations: Ableton Note; Slate + Ash instruments that look like art installations; Maschine JAM touch strips; Spitfire LABS (one main knob); Ableton's *Inspired by Nature* and Live 12's generative tools.
- Diegetic controls: large knobs dragged along an arc, sliders, arpeggio strips, pads.
- Quantize and scale lock are always on. Chords and arpeggios are built in. Generative tools help start a song.
- Few options with good defaults that always sound good together. A few smart, rich controls rather than many knobs.
- Composing should feel effortless but still be an act of control and discovery.
- Calmwell look: clean UI over a dithered gradient, as in Duets (the clock: a clean circle border and face marks over a dithered circle). The sunburnt palette. Shining surfaces that reflect the flame, like the Sweeper tiles. The UI reacts to the player and the music.

## Decided by Arek (2026-12-08, after v1 of this plan)
- Name **Loom**: it fits the act of composing. Kind label **Making**.
- **Fixed track roles.** Each instrument keeps its own range in the mix, so there are never, for example, two similar pads.
- **Keep overdubs**: it adds what you just played to the pattern. To replace a pattern, **Clear** it and play again.
- **Undo** is required. In memory, history can be limited. A song restored from storage has no history, only its last state.
- **Two metres: 4/4 and 6/4.** 6/4 gives room for triads and three-note figures.
- **No scenes.**
- **Kindle picks at random**, with an optional choice of a few preferences on the Kindle screen; anything left open is randomised. 6/4 is as likely as 4/4.
- **Undo only**, no Redo.

## What the references teach
| Reference | Take | Leave |
| --- | --- | --- |
| Ableton Note | Capture: play freely, then keep what you just played; Note finds the loop length. Tracks with clips, melodic pads, a drum grid, an arpeggiator. | The size of the grid, sampling, the MIDI editor as a separate screen, scenes, export to Live. |
| Slate + Ash (Cycles, Choreographs, Auras) | Each control is tuned to a useful range, so most settings sound interesting ("sweet spots everywhere"). A parameter is shown as a growing shape, not a number. The interface itself moves with the sound. | Deep modulation, granular engines, sample loading. |
| Spitfire LABS | One main knob and a level fader per instrument; the knob means something different and musical for each sound. | Articulation menus. |
| Maschine JAM | Touch strips that play notes and chords, and strum or arpeggiate a held chord as the finger slides. | The 8×8 matrix, macro pages. |
| Inspired by Nature (Dillon Bastan) | Visual generators drawn from physics and growth: Bouncy Notes drops balls that bounce over a keyboard set to your key; Tree Tone grows branches that are resonators. The pleasure is watching a process make the music. | Max-style parameter depth. |
| Live 12 generative tools (Rhythm, Seed, Shape, Stacks, Euclidean) | Scale-aware generators: one press makes a pattern, a few controls (density, range) steer it. | The panel of parameters behind each one. |

Arek's own taste adds Steve Reich (process, slow change, phasing) and toys that feel like objects (Slate + Ash, Fors).

## The twist: kindle, tend, keep
Most pocket DAWs (Note included) are a grid of clips you fill. Loom is a small fire-lit room where five instruments sit around a turning wheel, each weaving its thread, and making music has three verbs:

1. **Kindle** — one press starts a song: a mood, a metre, a tempo and a first pattern on every instrument, made to fit together. It replaces the blank page.
2. **Tend** — you play over it, keep what you like, grow variations with a dial, and let loops *wander* a little each time round, the way a fire never burns the same twice.
3. **Keep** — what you play is captured; switching patterns while the song records becomes the arrangement. You perform the arrangement rather than edit it.

Three ideas carry it and set it apart from a copy:
- **Harmony leads.** The Chords track decides the current chord. Bass and Arp follow it, so changing a chord reharmonises everything at once and nothing clashes. Ableton Note has scale lock, but nothing follows chords.
- **Patterns are dialled, not rolled.** Every generator is deterministic: turning the Grow dial steps through a numbered garden of variations, and turning back returns the one you heard. Discovery stays under your hand.
- **Living loops.** A loop can stay exactly as written or wander gently around it each pass (a note steps to a neighbour, rests, echoes). The written pattern never changes. This is the Reich and *Inspired by Nature* part.

The fire is also the visual system: the flame at the centre of the wheel is the mix, and every surface in the room is lit by it.

## Feature set (v1 boundary)

### Song
- **Metre: 4/4 or 6/4**, chosen per song (Kindle picks one; it can be changed later).
  - 4/4: 16 steps a bar, felt as 4 beats.
  - 6/4: 24 steps a bar, felt as two groups of 3 beats (strong beats 1 and 4), which suits triads and three-note arpeggios.
  - Changing the metre keeps every note on its step; steps beyond the new bar length move into the next bar. This is one undoable step.
- Tempo slider 60 to 120 BPM (quarter notes), snapping to 4 BPM steps. Default 84.
- **Mood** is chosen when a song starts and can be changed later. All moods are on G, so they sit with the Calmwell hum: **Ember** (G Lydian, the Calmwell home), **Day** (G major), **Dusk** (G Dorian), **Night** (G Aeolian). Changing the mood moves every note, because everything is stored as scale degrees.
- Global **Room** knob: one shared reverb plus a tempo-synced echo (a dotted eighth in 4/4, a quarter in 6/4). This is the only effect control.
- The ambient bed (`audio.ambience`) hums the root of the current chord, so the room itself follows the harmony.

### Five instruments, fixed roles
Each track has one role and its own range in the mix, so no two tracks compete. Each offers three sounds within that role, one main knob, a level fader and a Wander knob. Nothing else.

| Track | Range | Sounds (first is default) | Main knob (one end → other) | Plays from | Harmony |
| --- | --- | --- | --- | --- | --- |
| Drums | full, transient | Hand drum (the Duets kit), Soft kit (a round kick, brushed noise snare, shaker, rim), Wood (log drum, clave, tuned blocks) | **Body**: tight and dry → round and roomy | 8 pads | none |
| Bass | G1 to G3 | Round (sine plus a soft second harmonic), Pluck (a pre-rendered plucked string), Hum (a long, filtered soft saw) | **Warmth**: dark and short → open and long | 8 pads = chord tones over two octaves | follows the chord |
| Chords | G3 to G4, sustained | Pad (the Calmwell pad), Felt keys (a soft FM electric piano), Choir (a vowel hum) | **Bloom**: close, slow attack → wide, brighter, more Room | 8 chord pads, or a strum strip | **sets** the chord |
| Arp | G4 to G6, short | Tongue drum (Ripples), Kalimba, Glass pluck | **Shimmer**: plain → octave-up ghost and echo | arp strips | follows chord tones |
| Lead | D4 to D6, melodic | Chimes, Breath flute (sine and breath noise), Soft lead (a gentle saw with glide) | **Air**: pure → breathy, longer tail | 16 pads (8 on phones) = scale degrees | in the scale, free |

Every main knob moves several hidden parameters between two hand-tuned ends that both sound good (filter, envelope, layer mix, reverb send). There is no setting that sounds broken.

### Chords and their voicing
- 8 chord pads per mood: the 7 diatonic chords, each with one curated colour (add9, maj7, m7, sus2), with the diminished chord replaced by a sus chord on V; pad 8 is the tonic an octave up with a different colour.
- **Automatic voice leading**: each chord takes the inversion nearest the previous one, within the Chords range. This is what makes any order of pads sound good.
- The **strum strip** plays the current chord's notes as you slide (Maschine JAM style).

### Arp strips
- Four vertical strips. Each strip is a ladder of the current chord's tones over two octaves.
- Touch and hold: the note under the finger repeats at the track's rate (a small toggle: eighths or sixteenths in 4/4; quarters or eighths in 6/4, so a triad fills a group of three). Slide: it walks the ladder. Two fingers: the two notes alternate. All timing snaps to the grid.
- While held, the ladder re-forms on each chord change, so a held finger keeps sounding right.

### Patterns and the arrangement
- Each track has **4 pattern slots** (A to D), each 1, 2 or 4 bars. A pattern is a list of notes on 16th steps, stored as scale degrees (Lead), chord-relative degrees (Bass, Arp), chord pad numbers (Chords) or pad numbers (Drums), plus an accent flag. No velocity editing.
- Tapping a slot queues it to start at the next bar (shown on the wheel's rim). Tapping the playing slot stops the track at the next bar.
- **Song**: press Record song and play; every bar stores which slot each track played. Play song replays it. Editing is limited to **Record from here** (tap a bar in the song strip and record over everything after it) and trimming the end. There are no scenes: performing the switches is the arrangement.

### Recording and editing
- **Keep (capture)**: the focused instrument is always listening. After you play, Keep remembers the last phrase and adds it to the current slot (overdub), guessing its length as 1, 2 or 4 bars when the slot is empty. Notes snap to the nearest 16th, with output latency compensated.
- **Clear** empties the current slot (held briefly, so it isn't hit by accident). To replace a pattern: Clear, then play and Keep again.
- **Steps view**: a grid for the focused track: one column per 16th (16 or 24 per bar, with beat groups shaded), paged by bar, rows matching that track's pads (same order and shading). Tap to place or remove, hold to accent.

### Undo
- An **Undo** button sits in the top bar, always visible while playing. There is no Redo.
- Every change to the song is one step: Keep, Clear, a Steps edit, a Grow turn (one step per release, not per click), a sound choice, a knob or fader gesture (one step per release, including Room and levels), Wander, mood, metre, tempo, Kindle, and each song take or trim.
- Not undoable: starting and stopping, and launching slots. Those are performance, not edits.
- History lives in memory only, up to **100 steps** (each step stores a compact copy of the changed track or song settings). A song loaded from storage starts with empty history, holding only its last saved state. Switching songs clears history.
- The bottom line says what was undone ("Undid Keep on Bass.").

### Generators
- **Grow dial** (one per track, on the bench): a detented knob; each click is a new seed and a new pattern in the current slot, heard from the next bar. Turning back returns earlier seeds. A short **Density** slider sits beside it. Generators are curated templates plus seeded variation, not plain randomness, with separate template sets for 4/4 and 6/4:
  - Drums: 4/4 templates (a backbeat, a 3-3-2, a half-time, the djembe figure from Duets) and 6/4 templates (a two-group pulse, a 3-against-2 bell line, a slow waltz-like sway), with Euclidean hats and ghost notes; density adds layers.
  - Bass: takes its rhythm from the kick of the current Drums pattern, mostly roots and fifths, with an approach note into chord changes.
  - Chords: a progression from a curated list per mood, with a rhythm template (whole bars, halves, pushed stabs; in 6/4, chords on beats 1 and 4).
  - Arp: a shape (up, up-down, inward, as played, random within the chord), a rate and an octave span. In 6/4, triads fall into groups of three.
  - Lead: a short motif, an answer and a return (A A′ B A over 4 bars), leaving rests and ending phrases on chord tones.
- **Kindle** (on the intro screen as "Start with a spark", and in the Songs sheet) opens a small Kindle screen with three optional choices, each starting on **Any**:
  - Mood: Any, Ember, Day, Dusk, Night.
  - Metre: Any, 4/4, 6/4.
  - Pace: Any, Slow (60–76), Walking (80–96), Flowing (100–120).
  - One large Kindle button below. Whatever is left on Any is picked at random, all options equally likely. The last choices are remembered for next time.
  - It fills slot A on all five tracks with seeds that agree, plus slot B with a denser sibling, so switching works from the first minute.
  - Kindling again on the same screen (before leaving it) tries another start; the whole kindle is one undo step.

### Wander (living loops)
- A small knob per track, 0 to 1. Default 0 for Drums and Bass, low for Arp and Lead.
- Each time a loop comes round, notes may step to a neighbouring degree or chord tone, rest, echo on the next 16th, or (for Arp) jump an octave. The note on the first beat of each bar (and beat 4 in 6/4) never moves. Seeds are per pass, so a song replays identically.
- On the wheel, a wandered note is drawn slightly off its written mark.

### Saving
- Autosave the current song (its last state, no history) on every change. A Songs sheet lists up to 12 songs (mood, metre, tempo, a few-word auto name, a tiny wheel preview), with New, Duplicate and Delete. One song is a few kB of JSON, well inside local storage.

## Look
- **The wheel** sits in the centre: a clock-like circle in the Duets style, a clean border and face marks (16 or 24, with beat marks stronger) over a dithered disc. Five concentric rings are the threads, one per track, showing the playing pattern as marks, with a sweeping playhead hand. The flame burns in the middle; its height and flicker follow the master level (one shared `AnalyserNode`), and it leans towards whichever instrument just played.
- **The stations**: the five instruments sit on an arc around or below the wheel like objects in an installation, each a distinct dithered shape (a drum, a long string, an organ of bars, a set of tines, a hanging chime). Kinds are told apart by shape and texture in the Calmwell palette, at similar lightness. Each station holds its 4 pattern tiles and a fader.
- **Fire-lit surfaces**: pads, tiles, knobs and strips are lit like the Sweeper tiles, catching a moving highlight from the flame. Livelier music means livelier light.
- **The bench** is the focused instrument's play area: the main knob (a large arc, dragged around its path, with a vertical drag as a fallback), the Grow dial, Wander, the sound chooser (3 small tiles), Play/Steps, Keep, Clear and the play surface.
- **Feedback**: a pad press ripples and lights its mark on the wheel; kept notes rise from the bench into their thread; a queued slot shows a marker on the rim; a bar line passing sends a faint pulse round the face; Kindle lights the stations one by one; Undo briefly dims the thread that changed.
- Text is minimal: instrument names, the mood and metre, and a short line at the bottom ("Kept 2 bars.", "Slot B from the next bar.").

## Devices
- **Tablet landscape** (main): the wheel and stations on the left, the bench on the right.
- **Tablet portrait**: the wheel on top, the stations in a row, the bench below.
- **Phone portrait**: a small wheel with the stations as a tab row, then the bench. 8 Lead pads, Steps paged per half bar in 6/4. Song recording works; the Songs sheet is full-screen.
- Pointer Events, multi-touch on pads and strips, no hover-only features.

## Sound budget (it has to run on Android Chrome)
- Pitched sounds are **pre-rendered** with `OfflineAudioContext` when a sound is chosen: one sample every 4 to 5 semitones, re-pitched with `playbackRate`, and two layers only where the main knob crossfades them. Each play is then a buffer source plus a gain.
- Pads and the Hum bass run live through `audio.partials`, limited to 4 voices per chord with a release overlap.
- One filter and one panner per track; one shared reverb (3 s); one shared delay.
- A global voice cap of about 24, stealing the oldest released note first.
- A look-ahead scheduler (a 25 ms timer, scheduling 120 ms ahead) on the audio clock. Visuals read the same clock.
- Levels: track defaults are pre-mixed so five tracks sum under the master compressor.

## Not in v1 (deliberate limits)
Audio or microphone recording; sample import; MIDI; metres other than 4/4 and 6/4; swing; velocity, note length or automation editing; per-track effects; more than 5 tracks or 4 slots; scenes; changing a track's role; key changes within a song; undo history across reloads; audio export (planned for phase 3 through `MediaRecorder`).

## Plan
1. **Prototype 1 (the core loop)**: the wheel, five tracks with their default sounds and main knobs, pads, chord voicing with follow, Keep and Clear, Steps, 4 slots with queued launch, the Grow dial, Kindle with its screen, 4/4 and 6/4, Undo, and autosave of one song. Judge on a tablet: does starting a song feel effortless, and does it always sound good?
2. **Prototype 2**: three sounds per track, arp and strum strips, Wander, Song recording and playback, the Songs sheet, phone layout.
3. **Polish**: fire-lit materials everywhere, the flame and station reactions, audio export, a timing calibration shared with Duets, Polish strings, a hidden phase mode for Arp (a loop one step shorter than the bar, after Reich's *Piano Phase*).

## Risks
- **Touch latency on Android** can make captured notes land late. Compensate with `outputLatency`/`baseLatency`, and add a calibration panel if it isn't enough.
- **Two big knobs** on the bench (the main knob and Grow) may be confused. Grow has detents and dots, the main knob a smooth glowing arc; check on device.
- **Polyphony on phones**: if pads with long tails overrun, shorten releases and lower the voice cap on coarse pointers.
- **Chord-relative storage** must survive slot switches mid-bar, mood changes and metre changes; test that with real songs.
- **24 steps on a phone** are narrow in Steps view; paging by half bar keeps targets large.

## Open questions
None at the moment; the next decisions come from playing prototype 1.