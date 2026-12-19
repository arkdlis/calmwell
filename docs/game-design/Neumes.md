# Calmwell Neumes: game design v6 (2026-12-19)

**A puzzle game that teaches you to hear music as relationships.** You learn a notation in which every sign describes how one sound relates to another, never which sound it is. Working out a sign means discovering an idea from music; using it trains your ear. You play on an array of chimes. By the end you can hear a short tune or a chord and write it down, read a line and hear it in your head, and make up phrases and harmonies that sound right.

The game is about **pitch only**: melody (notes in sequence) and harmony (notes sounding together). There are no note lengths, rests or tempos.

Kind: **Music** (last in the launcher's Music row). Size: **1 to 2 hours**, about 36 puzzles. Save key `calmwell:neumes`. Code: [`src/neumes/index.html`](../../src/neumes/index.html).

This doc replaces the lore-first design in `claude/calmwell-neumes-scope.md`, which stays as history. Prototypes so far: 1 (https://claude.ai/artifact/FJdm2dScJLkaTMtMKqUhjz), the slice v2 (https://claude.ai/artifact/YZLMVaBY5eNq5hg91n75zb), and the chimes prototype, now the full horizontal slice (https://claude.ai/artifact/TZfp8PEfZv5oaGooVAUqtp; see "As built in prototype 4").

## Why this framing
Arek, after slice v2: better, but still not there; emphasising lore so early was probably wrong. What matters is an unfamiliar but sound notation, built on a different way of perceiving music, with no unfamiliar pitches. Players learn the linguistics of the notation and, at the same time, music theory rooted not in absolute pitches and tempos but in relations between sounds: theory that trains the ear and teaches musicality.

Then (v6): instead of a step sequencer, an array of chimes to play on; feedback when a sound rings is a wave, not a picture of notes. Focus on pitch: both notes sounding together and melody. Drop note lengths and pauses.

## Pillars
1. **Relations, never absolutes.** No note names, no frequencies, no tempo numbers. Every sign is a relationship: a move, a distance, a return home, a sound stacked on another.
2. **Familiar sounds, unfamiliar writing.** Ordinary tuning and ordinary scales. All the strangeness is in how music is written down.
3. **The ear is the evidence.** Nothing on screen draws a tune as a picture. What you see when something sounds (a chime swaying, a wave) is scaffolding that falls away.
4. **Deduce, then hear, then use.** Each idea is first worked out from examples, then recognised by ear, then used to make music.
5. **Name it after you find it.** The game never says what a sign means. When you finish a group, the idea you discovered gets its plain music name.
6. **Calm.** No timer, no penalty, no score. Being stuck means wandering to another group and coming back.

## What the player learns
| Idea | In music terms | What the ear can do afterwards |
| --- | --- | --- |
| Direction | melodic contour | hear whether a tune rises, falls or stays |
| Distance | steps and leaps | tell a step from a leap, and how big a leap is |
| Home | the tonic | hear which note sounds like rest |
| Tension and rest | cadence, scale degrees against the tonic | hear whether a phrase asks or answers; feel which notes lean toward home |
| Together | harmonic intervals | hear two notes at once as one sound and judge their distance |
| Restful and restless | consonance and dissonance | tell intervals that settle (octave, fifth, third) from ones that rub (second, seventh) |
| Chords | triads | hear three notes as one chord, and hear it as bright or dark |
| Echo and mirror | sequence and inversion | recognise a shape moved to a new start, or turned upside down |
| Mode | scales as patterns of whole and half steps | hear the same moves change colour on a different ladder |
| Call and answer | phrase and form | build a phrase that asks and one that answers, ending on a chord that rests |

These are the ideas musicians train with movable-do solfège, scale degrees and interval and chord drills, so the skills carry over to real music.

## The notation
### Principles
- A line is a tune. It starts on **home**, which is never written.
- Each note sign is a **move** from the previous note, counted in **steps of the current scale**. Because steps aren't all the same size, the Mode group can later show that "one step" is sometimes a whole tone, sometimes a half.
- Only one sign is absolute: the **ring**, which returns home from anywhere.
- **Notes sound together** when their signs are **bound**. In a bound group, the first sign moves from the previous note as usual, and each further sign stacks on the one before it. After the group, the next move is measured from the group's first (lowest-written) note, its **base**.
- **No time is written.** Every note or chord takes one even, unhurried pulse (about 0.9 s). A **notch** ends a phrase and leaves a breath of space before the next.
- **Every puzzle has its own home pitch**, chosen within a comfortable range, so absolute pitch is no help; only relations count.

### Signs
Built from strokes, each stroke carrying one feature: systematic, not pictorial (the slice's drawings stay).

| Sign | Meaning | Group |
| --- | --- | --- |
| Stem with a head on the right / left / top | one step up / down / the same note | Direction |
| Cross-strokes on the stem (none, one, two) | a move of one, two or three steps | Distance |
| Ring head | home | Home |
| Notch | end of a phrase | Tension and rest |
| Bind: a stroke joining the feet of neighbouring signs | these notes sound together | Together |
| Hook right, alone in a phrase | echo: the phrase before, starting one step above its first note | Echo and mirror |
| Hook left, alone in a phrase | mirror: the phrase before, every move upside down, from its last note | Echo and mirror |
| Ladder at the start of a line | the mode: long and short rungs for whole and half steps | Mode |

**Examples** (home on G, major scale): ring bound to two-step and two-step = G B D sounding together, a bright chord on home. The same marks starting one step up (A C E) give a dark chord: the player hears bright and dark before ever meeting the words major and minor.

**Bounds.** Twelve chimes, from two steps below home to nine above (the home chime's place on the array moves with each puzzle's home). At most three notes sound together. Tunes are compared by the notes sounded, in order, with bound groups as sets; any equivalent spelling is accepted.

## The chimes
### Playing
- A row (on wide screens a gentle arc) of **twelve chimes**, low to high, all alike and **unlabelled**. Tap one and it rings with a long, clear bell tone.
- Each puzzle retunes the array to its scale and home. **The home chime is marked** with the ring sign on the rail and a warmer tint (Arek's call, v3.2).
- **Together:** chimes struck within about 150 ms of each other count as one chord (two or three fingers at once). Fallback for a mouse or one finger: hold a chime, then tap others while holding.
- Reading a line means **playing it back**. The chimes remember what you played, and the last notes are judged as you go: when they match the line (or make a good answer), the puzzle is solved. No Check, Delete, Clear or Replay. A row of small rings above the chimes shows the last notes, as many as the line needs (v3.2).

### Seeing a sound
No notes on a grid. When anything rings, the screen shows **the sound itself**:
- The chime that rings sways and glows.
- **Motes** drift up from the band above the chimes and fade with the ring: higher notes rise faster and smaller; positions are random, so they never show which chime rang. No literal waveform (tried; it looked corny).
- When notes sound together, their motes could show how they agree: settling into a steady drift for restful intervals, flickering for restless ones. You'd see consonance, not where a note sits.

### Scaffold that falls away
Each group moves through three kinds of evidence, like the hints that disappear in Resonance:
1. **Hear and see.** When a line plays, its marks light, the chimes it uses sway and the wave shows.
2. **Hear and wave.** The chimes no longer sway; only the wave shows.
3. **Hear only.** No wave, no swaying; the marks still light so you know where you are.

The **drone** on home is scaffolding too: it sounds under early puzzles and fades in later ones, so you learn to hold home in your ear.

## Groups
Ten groups of three to four puzzles. Each is ordered so a simple wrong theory fits its first puzzles and a later one breaks it. On the map, a group shows only its new sign until finished; then it shows its name and one line about the idea.

| # | Group | Puzzles (formats) | The wrong theory to break | Needs |
| --- | --- | --- | --- | --- |
| 1 | **Direction** | Read, Write, Read, By ear | "each sign is a fixed note" (the same sign sounds at different heights) | – |
| 2 | **Distance** | Read, Write, Shape, By ear | "a cross-stroke adds a note" (the number of notes stays the same) | 1 |
| 3 | **Home** | Read, Write, Sort, By ear | "the ring is two steps down" (it lands home from any height) | 2 |
| 4 | **Tension and rest** | Sort, Answer, Answer | "answers copy the call" (any phrase that comes to rest works) | 3 |
| 5 | **Together** | Read, Write, By ear | "the bind means quickly, one after another" (they ring at once) | 2 |
| 6 | **Restful and restless** | Sort, Sort, Mend | "wider is rougher" (an octave rests, a second rubs) | 5 |
| 7 | **Chords** | Read, Sort, By ear, Write | "same marks, same chord" (the same stack is bright from one place, dark from another) | 3, 5 |
| 8 | **Echo and mirror** | Read, Write, Match, Answer | "the echo repeats the same notes" / "the mirror plays backwards" | 2, 4 |
| 9 | **Mode** | Read, Sort, By ear, Compose | "the ladder is decoration" (the same marks change colour; steps differ in size) | 3, 7 |
| 10 | **Call and answer** | Compose, Compose, Compose | – | 4, 7, 8 |

Plus **hidden lines**: four short Read puzzles in the map's decoration. About 36 puzzles in all.

### Non-linear by design
The dependency column is the structure. After Distance, three paths open (Home, Together, and from Home the rest). Later puzzles borrow a sign from a group you may not have finished. Nothing says so; you meet a sign you don't know. Go learn it, come back.

## Puzzle formats
| Format | You get | You give | Trains |
| --- | --- | --- | --- |
| **Read** | marks | the tune, played on the chimes | hearing marks in your head |
| **Write** | a tune, heard | the marks | naming what you hear |
| **By ear** | a tune, heard only (no scaffold) | the marks | dictation |
| **Shape** | marks, heard | which of three contours | contour |
| **Sort** | marked examples and open lines | the same marking for the open lines | finding the rule: rest/tension, restful/restless, bright/dark |
| **Match** | shuffled lines and recordings | the pairs | holding several readings at once |
| **Mend** | a line with one wrong mark, and how it should sound | the fix | close listening |
| **Answer** | a call | a phrase that answers it | cadence |
| **Compose** | a short brief | a whole call and answer | musicality |

### Judging music
Answer and Compose accept anything with the right musical properties, all computed from the notes:
- **Rest:** a phrase ends on home, or on a chord built on home from restful intervals. **Open:** it ends away from home.
- **Balance:** an answer about as long as its call (the same number of notes and chords early on, within one later).
- **In prototype 3, answers are played on the chimes rather than written**, which felt closer to speaking; Compose may follow.
- **Brief constraints** from what the groups taught: "include a leap of three steps", "approach home by a step", "end on a bright chord on home", "use the mirror", "keep every chord restful".
- When something is off, a short far-away phrase plays and the message line says it plainly in music words the player has already earned: "Not quite: this answer doesn't come to rest on home." Only the first problem is named.

## The game's words
Plain words only, never one that gives away a sign before it's found:
- Before a group is finished: puzzle, line, marks, chimes, map.
- After it's finished, its idea is named and used in messages from then on: step, leap, home, phrase, together, restful, restless, chord, bright, dark, echo, mirror, mode, call, answer.

The **notebook** lists solved lines (tap to hear) and the ideas you've named, each with one plain sentence.

## Script keyboard
For Write, By ear, Answer and Compose. A line of slots with a caret; keys for the signs you've met; icon keys for the cross-stroke and the **bind** (binds the selected sign to the one before it); Delete; Check, which becomes Next after a solve. Tapping a line plays it, lighting each mark as it sounds.

## Sound
- **Bells and chimes:** a strong fundamental, a quiet octave and twelfth, an instant attack and a long ring. Chords ring as one sound. Clean tuning, no detune, so beating in restless intervals comes from the intervals themselves.
- **Home moves:** each puzzle picks a home within a comfortable band, never far from its neighbours.
- **The drone** on home under early puzzles, fading later.
- An even pulse of about 0.9 s per note or chord; a phrase break adds one pulse of space.
- Replies and "not quite" figures come from far away: darker, panned, wetter.
- Partial wavetables, one reverb, a voice cap of about 16 ringing notes.

## Look
- Calmwell's dither, dark and warm, on the fine pixel grid like the other 2D games, over the same slow fog as the other games, kept quieter behind a puzzle and the map. The scene draws the objects; sharp marks, text and touch targets sit on top.
- **A puzzle** keeps its places whatever the format: the lines of marks on a **stone tablet** at the top (pecked, lit along its top edge, casting a soft shadow), the task under it on a darker pool so it reads, the motes in the middle, and the **chimes** or the keyboard at the bottom, close to the thumbs. The open line has a glowing edge (it breathes when it waits to be played); a line that sounds lights up, and its marks glow one by one.
- **Chimes** are metal tubes on strings from a bronze rail, shaded in a few dithered tones with a bright highlight. Their lengths follow their pitch, so lower chimes hang longer. Home's tube is warmer, with the ring sign over the rail. Struck, a chime swings like a pendulum (longer ones slower), lights up with a glint sliding down it and a glow around it. They dissolve in when a puzzle opens, and stay out after a solve, when the closing run swings them in turn.
- The motes are drawn in the dither in glow and cream, rising from just above the chimes, so they belong to the scene.
- **The map is a map of ideas:** ten seals joined by threads that follow the dependencies. Seals are dithered discs with sharp rims: a dim stone with a dashed rim while asleep, a warm stone once open, glowing ember with a halo once discovered, with the group's name under it. Threads are sharp lines: those into open groups glow, with a dithered light running along them; the rest are faint dotted lines. The selected seal has a slowly pulsing ring. (Planned: borders drawn from the signs, where the hidden lines live.)
- Discovering a group shows its name large in the status, in spaced capitals.
- No lore in v1.

## Devices
Tablet first; phones in portrait. Twelve chimes fit a 360 px phone at about 28 px each with 2 px gaps, so on phones the array can shift to show the nine around home first, with a swipe for the rest, or the chimes stretch into a two-row zig-zag. To be tested. Multi-touch for chords; hold-and-tap as the fallback. Pointer Events throughout; no hover-only features.

## Plan
1. ~~Prototype 3: chimes and the first branch.~~ Done, then grown into prototype 4.
2. ~~Prototype 4: the remaining groups.~~ Done: all ten groups, 36 puzzles (see below).
3. ~~Import into the repo.~~ Done: `src/neumes/` on the shared styles and script, a launcher tile and a preview (chimes on a rail ringing a short tune, motes rising).
4. **Next:** playtest the whole path with friends and family; tune difficulty per group (where people stall, where it's trivial); hidden lines; consonance in the motes; chime spacing by real distance; Polish strings check; phone tuning.

## What carries over from the slice
Kept: the signs' drawings (minus the long head and the silence tick), comparison by sound, the keyboard, bells, the stone slab, the dithered scene, the map's layout and non-linear opening.
Changed: the grid and editor become the chime array and the wave panel; places become groups named after you finish them; every puzzle gets its own home; the drone and visual feedback become scaffolds.
Dropped: note lengths, silences and bars of equal time; the Halu and all lore.

## As built in prototype 4: the horizontal slice (2026-12-19)
Same artifact as prototype 3 (https://claude.ai/artifact/TZfp8PEfZv5oaGooVAUqtp), now with **all ten groups and 37 puzzles** playable end to end. Hidden lines are not built.

**Groups and puzzles**
| Group | Puzzles |
| --- | --- |
| Direction | Read, Write, Read (home lower, moves below it), By ear |
| Distance | Read, Write, Sort (sound only: a leap of two or of three), By ear, By ear |
| Home | Read (lines start away from home for the first time), Write, By ear |
| Tension and rest | Sort (rest/open), Answer (come to rest), Answer (arrive by a step) |
| Together | Read, Write, By ear |
| Restful and restless | Sort (with marks), Sort (sound only), Mend |
| Chords | Read (three chords), Sort (bright/dark), By ear, Write |
| Echo and mirror | Read (echo), Read (mirror), Write, Match, Answer (with the mirror) |
| Mode | Read (dark ladder), Sort (sound only: dark/bright), By ear (with ladder), Compose (dark chimes: four notes, a leap, rest on home) |
| Call and answer | Compose (call away, pause, answer home by a step), Answer (end on home's bright chord), Compose (own call and answer, ending on home's bright chord) |

**Notation as built:** echo repeats the previous phrase one step higher; mirror replays its moves upside down from its last note (the move into the phrase counts, from home or from the note before); ladders Lb (bright, major) and Ld (dark, natural minor) at the start of a line. Chimes are tuned to the puzzle's ladder. Restless means two stacked notes a single step apart.

**Playing vs writing (Arek: it wasn't clear when to play and when to write):**
- The rule on screen: **chimes visible = play on them; keyboard visible = write marks.** Chimes are hidden in Write, By ear, Mend, Shape, Sort and Match.
- The open line you must play shows a chimes icon (no play button) and a dashed glowing border. Lines you listen to show a bright ▶. Match lines have no ▶; their recordings 1–3 sit under them.
- A status line under the stone always says the task: "Play the open line on the chimes.", "Tap ▶ to hear the open line, then write its marks.", and so on.

**Feedback (Arek: make completion, progress and failure clearer):**
- **Solved:** the stone glows, the head reads "Read · Solved", the status turns gold ("Solved."), the line plays back with its marks lighting, and a primary **Next puzzle** button appears where the input was.
- **Group done:** the status says "Direction discovered." with the idea's summary and "Now open on the map: a new group." The button becomes **Back to the map**, where the new group's sign has appeared.
- **Not yet:** the status turns rose, shakes once and says what to do ("Not quite. Read the marks again and play once more.", "Not quite. That is how your marks sound; compare with the line.", or the broken rule for answers). The played rings flash ember. For playing puzzles this appears only after a pause (1.7 s, 2.6 s for Compose), so a phrase can finish.
- **Compose** splits what you played into phrases at pauses longer than a second.

**Round 2 (2026-12-19, from Arek's notes):**
- **No played-notes counter.** The rings over the chimes kept showing only the needed number of notes when more were played, which confused; the status line carries the feedback instead.
- **Solving pops:** a ring of light and a spray of sparks bursts from the stone through the dither, the status text springs in, and the chimes run up home's bright chord. Discovering a group is bigger: two rings, more sparks, a longer run and the chord ringing out at the top. Answer and Compose replies follow the flourish.
- **Modifier keys work like Shift on a phone:** press Stroke or Bind first, the keys redraw with the cross-strokes or the binding foot, the next mark you type takes it, then the modifier lets go. Each modifier button shows the change it makes (one stem → the next: no cross → one → two → back; unbound → bound).
- **More ear training for distance:** the Shape puzzle (unclear) is gone; Distance gained a sound-only Sort (leap of two or three) and a second By ear.
- **Chords:** a **Together** button sits under the chimes in puzzles that need chords: press it, tap the notes one by one (mouse friendly), and the chord closes when you lift it or ring a third note. Tapping at the same moment still works. The task line says so.
- **Map:** tapping a group twice opens it.

**Map:** all ten seals; unopened ones show "?"; threads follow the dependencies; on portrait screens the map turns vertical with wrapped labels.

## Risks
- **Feeling like school.** Naming only after discovery, no explanations, music as the reward.
- **Players who struggle to hear intervals.** The scaffold falls away per group, not all at once; early ear-only puzzles use steps and big leaps.
- **Chords on small screens.** Twelve narrow chimes and multi-touch may be fiddly on phones; the hold-and-tap fallback and a shifted view need testing early.
- **The wave giving answers away.** Interference figures could let players sort restful from restless by eye. Fine as scaffolding in Together; the Restful and restless group drops to sound only by its last puzzle.
- **Judging musicality by code.** Each check is a property a group taught, named plainly when it fails.

## Open questions
- Whether interval size is ever counted in half steps, or only in scale steps with the Mode group revealing the difference (current choice: scale steps only).
- How many chimes phones really need, and the best layout for them.
- Whether chords of four notes (sevenths) belong in v1 (current choice: no, three at most).
- **Semitones on the instrument.** Arek asked whether the chimes should include semitones, like a keyboard. Current view: not as extra keys, since the notation counts scale steps and chromatic notes it can't write would only confuse. Instead, space the chimes by their real distance (a half step close, a whole step wider), so the scale's shape is visible and the Mode group can later show steps of different sizes. To try in prototype 4.