# Calmwell Loom: Mix and Jam (plan, 2026-12-09)

The last part of Loom: two more views of a song you've made. [Loom-next.md](Loom-next.md) stays the plan for everything else.

## Three views

| View | Polish | You are | On screen |
| --- | --- | --- | --- |
| **Create** | Stwórz | writing patterns | today's room |
| **Mix** | Miks | playing the song | five strips, flame |
| **Jam** | Dżem | playing a real instrument along | scrolling chart |

- One switch, same song, same transport: switching views never stops playback.
- Mix and Jam never edit patterns.
- The switch sits in the top bar on wide screens and at the bottom on phones, where the top bar is full. Undo only shows in Create.

Two things apply to the whole of Loom: the **metronome** and the song's **key** (both below).

---

## 1. Mix

### Strips with three pages
Five strips, one per instrument. The top of each strip never changes; a page switch changes what the long part of all five does.

- **Always there:** instrument name (tap to mute, hold to solo) and its ABCD patterns.
- **Level:** the strip is a volume fader.
- **Tone:** the strip is the instrument's tone control (Body, Warmth, Bloom, Shimmer, Air). It replaces the dial here, so all pages feel the same under the finger.
- **FX:** the strip is a punch-in touch strip.

### Punch-in effects, per instrument
Pick an effect from a row under the strips, then touch an instrument's strip. The effect is on **while you hold**, your finger's height sets how much, and letting go returns to normal.

| Effect | Finger higher means | Drawn in the strip as |
| --- | --- | --- |
| **Muffle** | more closed (lowpass) | fog filling down over the strip |
| **Echo** | more thrown into the echo; the tail rings after release | copies of the touch drifting up and fading |
| **Space** | more reverb | dots spreading and softening |
| **Stutter** | faster chop: 1/4, 1/8, 1/16, locked to the beat | the strip cut into that many slices |

- Several fingers work at once: hold Muffle on drums, then pick Echo and throw the lead. A touch keeps the effect it started with.
- Stutter starts and stops on the beat grid; the others respond at once.
- No latch, nothing saved, nothing to undo.

The drawings are where the Slate + Ash feel goes: each effect has its own moving pattern that follows your finger and the sound.

### Master and flame
Three small dials, saved with the song: **Room** (moved out of song settings), **Echo** (overall amount) and **Tilt** (dark to bright). The flame is just a sound visualiser, with no controls on it.

### Layout
On screen at once: mute, patterns, one page of strips, the page switch, master dials. Swapped: Level / Tone / FX.

```
Phone portrait (about 370 x 680 usable)     Tablet / desktop landscape

+---------------------------+              +----------+--------------------------------+
| flame      Room Echo Tilt |  ~140        |          | Drums  Chords  Bass  Arp  Lead |
+---------------------------+              |  flame   |  [A]    [A]    [A]   [A]  [A]  |
| Drm  Chd  Bas  Arp  Lead  |   ~35        |          |  [B]    [B]    [B]   [B]  [B]  |
| [A]  [A]  [A]  [A]  [A]   |              |          |  [C]    [C]    [C]   [C]  [C]  |
| [B]  [B]  [B]  [B]  [B]   |  ~150        |  Room    |  [D]    [D]    [D]   [D]  [D]  |
| [C]  [C]  [C]  [C]  [C]   |              |  Echo    |   |      |      |     |    |   |
| [D]  [D]  [D]  [D]  [D]   |              |  Tilt    |   |      |      |     |    |   |
|  |    |    |    |    |    |              |          |   |      |      |     |    |   |
|  |    |    |    |    |    |  ~260        |          +--------------------------------+
|  |    |    |    |    |    |              |          | [Level] [Tone] [FX]   effects  |
+---------------------------+              +----------+--------------------------------+
| Muffle Echo Space Stutter |   ~45  (FX page only; the space is kept on other pages)
|  [Level]  [Tone]  [FX]    |   ~45
+---------------------------+
```

Strips come out about 68 px wide on a phone and 150 px on a tablet. Phone landscape (about 280 px of height): patterns become a 2x2 block, the flame goes, and the page switch moves to the side.

---

## 2. Jam

You composed the backing; now you play over it. One chart shows where the music is going.

### One layered timeline
The chart scrolls right to left past a fixed **now** line. Layers, top to bottom: **bar numbers**, **chords**, then the **notes** of one instrument as bricks with their names on them. A brick's length is the note's length. No staves, no layer toggles.

The rows of the note area are the notes of the song's scale, labelled in a wide **left bar** that also tells you what to play right now.

```
+--------------+-----------------------------------------------------+
|              |  | 3             | 4             | 5              |  bars
|  Am7         |  | Am7           | Cmaj7         | D              |  chords
|  next Cmaj7  |  |               |               |                |
+--------------+--|---------------------------------------------------+
|  D           |  |               |               |  [D-------]    |
|  C   ● ┆     |  | [C---]        |      [C]      |                |
|  B     ┆     |  |               |  [B------]    |                |
|  A   ●       |  |     [A]  [A-] |               |           [A]  |
|  G   ● ┆     |  |          [G]  |            [G]|                |
|  F#          |  |               |               |      [F#--]    |
|  E   ● ┆ ◆   |  | [E---]        |  [E]          |                |
|  D           |  |               |               |                |
+--------------+--|---------------------------------------------------+
   left bar       now
   ● in this chord    ┆ coming in the next chord    ◆ land on
```

### The left bar
- The **current chord**, large, with the next chord's name under it.
- One row for **every scale note** in the range of the instrument shown, lined up with the bricks. Big letters, readable from a music stand.
- **In this chord:** the row is filled and lit; the root a little stronger.
- **Look-ahead:** over the last two beats before a change, the next chord's notes get a thin outline in a cool colour. Different colour and shape from the current ones, never a fill, so they can't be mistaken for each other.
- **Land on:** one note, marked with a diamond: the third of the next chord (the root if it has none, as in sus chords). It's a good note to arrive on.

All Loom chords are built from the song's scale, so every note you see in the chart is on one of these rows.

### Controls
Only these:

- **Part:** which instrument the chart shows: Lead (default), Chords, Arp or Bass.
- **I'll play it:** silences that instrument so you can take its part. It only applies in Jam; leaving Jam brings the sound back.
- **Patterns:** ABCD for all five instruments, so you never need to leave to change them. No volume or tone. A queued pattern shows in the chart from the bar where it will start.
- **Key** and **My instrument** (one popup, see below).
- Play and the metronome, in the top bar as everywhere. In Jam, Play gives a one-bar count-in.

Tempo stays in song settings.

### Layout
The chart gets the screen. No 50:50 split; the flame is only a glow behind the chart.

```
Landscape                                   Phone portrait

+------------------------------------+      +-------------------------+
| Part [Lead] [I'll play it]  [Key]  |      | [Lead] [I'll play] [Key]|
+--------+---------------------------+      +------+------------------+
|        |                           |      |      |                  |
| left   |   chart                   |      | left |  chart           |
| bar    |   (about 3 bars)          |      | bar  |  (about 1½ bars) |
| ~20%   |                           |      |      |                  |
|        |                           |      |      |                  |
+--------+---------------------------+      +------+------------------+
| Drums ABCD  Chords ABCD  ...       |      | patterns: five 2x2      |
+------------------------------------+      +-------------------------+
```

In phone landscape there isn't height for the pattern row, so a **Patterns** button slides it over the chart.

### Behind it
- The scroll position comes from `E.clock()`, which already follows the audio being heard.
- A new engine call lists a track's notes and chords for the coming bars, including a queued pattern.
- Brick length is the note length the engine already uses (the gap to the next note).
- Very short bricks drop their label; the row's letter in the left bar still names them.

---

## 3. Key (transposition)

Some keys are full of sharps and flats on a real instrument, so the whole song can be moved.

**It's easy.** Patterns don't store pitches: lead notes are scale steps, bass and arp notes are steps up the current chord, chords are numbered pads. So the generators and saved patterns stay as they are. We add one number to the song (`key`, -6 to +5 semitones) and:

- add it to the pitch in `engine.js` (`pitch()` and the drone's root); drums are left alone;
- move note and chord names in `theory.js` by the same amount, choosing ♯ or ♭ to suit the new key (chord names are fixed strings today, so their root letter has to be rewritten);
- keep bass notes from dropping too low by folding them up an octave;
- default old saves to 0.

There are two settings, because they answer different questions:

| Setting | Question | Changes the sound? | Where it lives |
| --- | --- | --- | --- |
| **Key** | What key is the song in? | Yes, everywhere (Create pad names follow) | the song; in song settings and in Jam; undoable |
| **My instrument** (C, B♭, E♭, F) | How are notes written for my instrument? | No, only the Jam chart's names | your preferences, for all songs |

The Key control shows how hard the result is, for example "A major · 3♯", counted for *your* instrument. An **Easy key** button picks the key with **no sharps or flats**; every mood has one:

| Mood | Today | Easy key (C instrument) |
| --- | --- | --- |
| Day | G major | C major |
| Night | G minor | A minor |
| Ember | G lydian | F lydian |
| Dusk | G dorian | D dorian |

---

## 4. Metronome
For all of Loom: a toggle next to Play. A soft click on each beat, stronger on the first beat of the bar (in 6/4 also a medium one on beat 4). It goes straight to the output, so effects and mutes don't touch it. It's a preference, not part of the song.

---

## Build order
1. **Shared:** view switch, Key, metronome.
2. **Mix:** strips with patterns, mute/solo, Level and Tone pages, master dials.
3. **Punch-ins:** per-track nodes in `sound.js` (a filter, an echo send, a reverb send, a chopper), then the strip drawings.
4. **Jam:** the timeline and left bar, then part picker, "I'll play it", patterns and count-in.

## To check on the prototype
- Phone layouts, especially both landscapes.
- CPU with the per-track effects.
- Chart timing over Bluetooth headphones.

## Not doing
Recording a mix, punch-ins outside Mix, effect controls on the flame, staff notation, instrument diagrams (keyboard, fretboard), listening through the microphone, printing, a guide volume or tempo slider in Jam, Jam-specific Kindle options.
