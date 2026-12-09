# Calmwell Loom: Remix and Jam views (ideas, 2026-12-09)

Two new views for the last part of Loom, drafted from Arek's notes. Nothing here is decided yet; open questions are at the end. [Loom-next.md](Loom-next.md) stays the plan for prototype 2, and both views build on its Songs sheet, sounds, Keep and layout.

## Three views, one switch
Loom today is one view (the **room**: hearth, stations, bench). It gets a switch with three states: **Compose** (today's room), **Remix** and **Jam**. The switch sits in the top bar, before Song. All three show the same song and the same transport, so Play never stops when you switch views.

| View | You are | Hearth/clock | Stations | Bench |
| --- | --- | --- | --- | --- |
| Compose | writing patterns | clock: bars, chords, your notes | compact | pads/steps, Keep, Grow |
| Remix | performing the arrangement | the **punch-in** surface | **expanded into mixer strips** | hidden |
| Jam | playing a real instrument along | small flame, glow behind the sheet | hidden | the **chart** (scrolling chords + sheet) |

Remix and Jam never edit a pattern. They change what plays and how it sounds, so they're safe to play with: leave and the patterns are as you wrote them.

---

## 1. Remix

### 1.1 Mixer strips
The stations area grows to fill the bench's space (the same grid slot, so landscape and portrait layouts need no new rules). Each track becomes a **strip**; the strips sit side by side, five of them. Each strip has three zones, and a zone is the same height on every strip so the eye reads *rows* across the mixer:

1. **Patterns row:** the four ABCD selectors, stacked, large (a finger-sized target each, not today's compact chips). Each keeps its progress line (2x thick, as in the feedback), the playing one lit, the queued one pulsing until the bar line. An empty pattern is dimmed but still selectable (it's a rest: a useful remix move).
2. **Tone row:** the track's main dial, bigger than in Compose, with the sound's two ends labelled (Body to Warmth, Bloom, Air, and so on: the names already in `sound.js`).
3. **Level row:** a tall fader, the longest part of the strip, so small moves are easy.

On top of the strip: the track name and sound name. Tapping the name **mutes**; holding it **solos** for as long as it's held (a quick dropout is the cheapest and best remix move). A muted strip dims and its fader stays put, so unmuting returns to the same level.

Phone portrait: the hearth takes the top third, the strips the rest; five columns of about 68 px still fit a 44 px target. Phone landscape and tablets use the room's two-column grid: hearth left, strips right.

Tone, level and pattern choices stay saved with the song as today. Pattern choice is not an undo step (it's performing); tone and level changes are not either (Undo is for editing patterns).

### 1.2 Master dials (resting state)
"Room" leaves the song sheet and joins a row of **master dials**, beside the hearth or under it. Persistent, saved per song, with a good default that sounds right. More are cheap because `sound.js` already has the shared reverb and echo buses:

| Dial | What it does | How (in `sound.js`) |
| --- | --- | --- |
| Room | size and amount of the shared reverb (today's slider) | `setRoom`, as now |
| Echo | amount of the tempo-synced echo, all tracks | scales the echo returns |
| Tilt | dark to bright across the whole mix | one tilt/shelf filter on the master |
| Drive (maybe) | soft saturation, a little warmth then grit | a waveshaper, optional |

These are the *resting* values. The punch-ins below are what you do on top of them.

### 1.3 Punch-ins
The idea from Pocket Operators and Maschine JAM: effects you **hold**, that go away when you let go, so you can't break the song and every gesture is a phrase. Rules for all of them:

- **Momentary.** Hold to apply, release to return to the resting state (the master dials). Several at once are fine on a touch screen.
- **Latch** with a small lock toggle: while it's on, a tap latches the punch-in instead.
- **Quantized where it's rhythmic.** Smooth ones (filters, echo, room) respond at once. Chopping ones (Flutter, Stir) start and stop on the next beat, so it always lands.
- **A second axis.** While held, dragging up and down inside the punch-in sets its amount (the Maschine JAM strip idea). A plain tap gives a good default amount.
- **Returns smoothly**, a few tens of milliseconds, never clicks.

The set for the first version (six, each a sweet spot, not a parameter panel):

| Punch-in | Gesture it gives | Sound | Flame |
| --- | --- | --- | --- |
| **Veil** | a hand over the fire | master lowpass closes, the mix goes muffled | flame sinks and darkens |
| **Thin** | the music steps back | master highpass opens, bass and body leave | flame turns tall and pale |
| **Throw** | a dub echo throw | echo send up on every track, feedback up while held, the tail rings after release | each spark leaves a fading ghost |
| **Bloom** | the room opens | reverb send and size up, dry down slightly | the glow widens |
| **Flutter** | a gate/stutter | master chopper at 1/8 or 1/16 (a gain LFO locked to the beat) | flame flickers on the chop |
| **Stir** | a fill | the engine adds ratchets and extra hits from the playing patterns (density up, deterministic: the same fill each time) | a burst of sparks, kept calm |

Later candidates, if these prove fun: **Freeze** (hold the current chord and let it ring), **Tape slow** (a short drop in pitch and speed, hard with scheduled synths), **Reverse swell**, **Octave up** on the Arp.

### 1.4 The hearth as the performance surface
"The clock can change its purpose": in Remix the face has nothing to count (the bars are in the strips and the chords are in Compose), so it becomes the **instrument for the punch-ins**, in the Slate + Ash spirit of a control that is an object, not a button.

- **Six stones** sit on the ring where the clock marks were, evenly spaced, each a dithered, flame-lit disc with a small engraved sign (no text on it; the name appears in the caption when touched). The ring is now an instrument, not a dial.
- Pressing a stone presses it into the surface (it dims and sinks slightly) and the **flame answers** as in the table, so you see the effect as well as hear it. The fire is the mix; its reaction to a punch-in is the feedback.
- The ring also shows quietly what the strips do: a faint arc per track for its level, so the hearth still reads as "the whole mix" and not only a button panel.
- The centre stays the fire. Chords are no longer printed; a small caption shows the current chord and bar number, so you know where you are without the clock.
- On a phone the stones are about 52 px, and a thumb can hold two at once.

Fallback if six stones are too busy on a small screen: three stones (Veil, Throw, Flutter) and the rest behind a long press.

### 1.5 Engine and sound contract (sketch)
- `Loom.sound.punch(id, on, amount)`: starts or stops a punch-in; the ones that live in the audio graph (Veil, Thin, Throw, Bloom, Flutter) get one small node chain between the track buses and `master.effects`, built once at start, bypassed (unity) at rest.
- `Loom.sound.setMaster(name, v)`: Room, Echo, Tilt (and Drive if it's kept). `setRoom` becomes `setMaster('room', v)`.
- `E.stir(on)`: lives in the engine because it changes which notes are scheduled; it asks `theory.js` for a fill from the pattern now playing.
- `E.setMute(track, on)` and `E.setSolo(track, on)`: gates at the scheduler (and releases held voices), not just the fader, so muted tracks cost no CPU and Stop leaves nothing ringing.
- Master dial values are saved in the song (`room`, `echo`, `tilt`); punch-ins and mutes are never saved. Songs from the prototype 1 save simply load the new dials at their defaults.

---

## 2. Jam

### 2.1 The idea
Loom becomes a **play-along companion**. In Compose you make a backing (drums, bass, chords, arp, and a lead you leave out or turn into a guide), then in Jam you play your real instrument over it (guitar, keys, a clarinet, a ukulele) and Loom shows you **where the music is going**: the chords, which notes fit each, and the lead part as sheet music. The clock matters little here, so the hearth is kept for the mood only.

### 2.2 The chart: a scrolling timeline
One horizontal timeline that **scrolls**, with a fixed *now* line at about a quarter of the width from the left. Bars don't swap; they flow past, so you can read ahead and never lose your place at a bar change.

```
 now
  |
  v
 | Am7        | Fmaj7       | C           | G           |      <- chord symbols, at their bar line
 |------------+-------------+-------------+-------------|
 |  o   o o   |   o   o  o  |  o  o   o   |  o   o   o  |      <- sheet (staff): the lead, scrolling
 |------------+-------------+-------------+-------------|
 |  A   C E   |   F   A  C  |  C  E   G   |  G   B   D  |      <- or note names, "easy mode"
```

Under the timeline, a **Now panel** (details in 2.3). On a phone in portrait: timeline on top, Now panel below. On a tablet on a music stand (landscape): the timeline wide, the Now panel on the right.

- **Time based.** Position comes from the audio clock (`ac.currentTime`), not from counting animation frames, so the scroll can't drift from what you hear. It draws at the display rate and moves a fixed distance per beat.
- **Look ahead about two bars**, look back half a bar (faded).
- **Count-in.** Press Play and the chart shows a one-bar count (4, 3, 2, 1, over a soft click) before the loop begins. Optional in the settings; on by default in Jam.
- **Pattern changes.** The chart follows whichever pattern is playing; if you queue another in Remix, it shows from the moment it's queued. With no queue it assumes the loop continues.
- **Loops forever**, as the song does. A thin bar counter ("bar 3 of 8") replaces the clock.

### 2.3 What the chart shows
Layers, each with a toggle; all on by default except the second sheet.

1. **Chords:** the progression as large symbols above each bar line (the Chords track, with the symbol styled by the Compose view's rule, one chord per beat at most). The chord now is bold; the next is lit as it approaches.
2. **Sheet:** one track shown as notation: **Lead** by default, or Arp or Bass (bass clef) with a picker. The part is exactly what the engine plays: if the patterns are rests, the staff is rests.
3. **Now panel:** the current chord large, with *what fits it*:
   - **Chord tones** (root, 3rd, 5th, 7th) as big chips: safe notes, the ones to land on.
   - **Scale tones** that aren't chord tones, as smaller chips: colour, passing notes (from the song's mood scale, in `theory.js`).
   - **Land on:** the note to aim at in the **next chord**, shown ahead of the change (the 3rd of the next chord, or the nearest chord tone to where the last one ended). This is the practical help for improvising, and costs one function in `theory.js`.
   - The **next chord** with its chips, dimmer.
4. **Instrument view** (optional, picked once in settings): the chord tones and scale tones drawn on a **keyboard strip** (two octaves), a **guitar fretboard** (frets 0 to 12; standard tuning, a Capo setting), or **just note names**. The hints follow the chord as it changes. Ukulele and bass fretboards later.

### 2.4 Notation: staff first, letters as the easy way in
Two styles, a toggle, saved in the settings (shared storage):

- **Staff** (default): treble clef (bass clef for Bass), key signature from the song's scale, barlines, chord symbols above, rests. Rhythm is always on the 16th grid, so only a few glyphs are needed: 16th, 8th, dotted 8th, quarter, dotted quarter, half and whole, with beams inside a beat. Durations come from the gap to the next note (or the pattern's note length, if the engine keeps one); a note crossing a bar line is tied. It's "good enough" engraving: readable, not publishable.
- **Letters:** the same timeline, but every note is a block with its **name** (and optionally the octave), its length in the block's width. For players who don't read music; also good for a Kalimba-like song. It uses the same scroll code with a different drawing function.

Drawing is to a canvas (as the wheel and pads are), the staff laid out ahead of time per pattern, then only translated each frame. Layout is cached per `(pattern, transposition)` and rebuilt when the pattern changes.

### 2.5 Taking the part (play-along)
- **Me** toggle per track on the Jam toolbar: the track you play yourself. Turning it on **mutes** that track (the same mute as in Remix) and puts its notation on the sheet. So: "Me: Lead" removes the lead and shows its part to play.
- **Guide level:** instead of fully muting, the track can be a quiet guide (about a quarter of its level, softened), so you can hear the tune you are meant to play while you learn it, then slide it to zero.
- **Tempo** for practice: the song's slider goes lower in Jam (down to about 50 BPM). Changes apply at the next bar line, so nothing lurches.
- **Click:** a metronome click that sits outside the song (for people who mute the drums).

### 2.6 Transposition
Two separate needs:

- **Key shift:** a ±6 semitone stepper that transposes the **backing and the chart together**, for a key that suits the voice or the instrument (a guitar in E, a clarinet in a friendlier key). Needs the generators to take a root offset; to be checked against how `theory.js` keeps the key (as a root plus the mood scale). It would be saved in the song as a transposition.
- **Instrument pitch:** C (default), B♭ (clarinet, trumpet, tenor sax), E♭ (alto sax) and F (horn): **display only**. The chart's notes and chords are written for that instrument, with the sound unchanged. A guitar **Capo** is the same kind of setting (chord shapes relative to the capo).

### 2.7 Hearth, clock and look
- The flame stays, smaller and in a corner (or glowing behind the paper), as aesthetics. It still reacts: it flares on a chord change, and it is the beat's soft pulse.
- The clock is gone; the bar counter and the *now* line do its work.
- The sheet is warm paper-like, lit by the fire, with high contrast for reading at a distance. A "Stand" mode (large type, dark background, no animation beyond the scroll) is the same view with the sizes raised. Phones in landscape work as a small music stand; an iPad on a stand is the main target.
- Screen wake-lock already holds while playing (done in `fff65cc`), and that matters most here.
- Touch is minimal while playing: a large Play/Pause, the count-in, the tempo and the Me toggle. Everything else is in a settings sheet.

---

## Build order
1. **View switch and shared plumbing:** the three-state switch, hiding/showing areas by view, per-track mute/solo in the engine, `setMaster`. (Small; unblocks the rest.)
2. **Remix strips:** the expanded stations with ABCD rows, tone dials, faders, mute and solo. The Room dial leaves the song sheet. Usable already.
3. **Master dials:** Echo and Tilt, saved per song.
4. **Punch-ins in the audio graph:** Veil, Thin, Throw, Bloom; then the stones on the hearth with the flame reactions. Then Flutter, then Stir (the engine side).
5. **Jam chart, letters first:** the scrolling timeline with chord symbols, bar counter, the Now panel with chord tones and *Land on*. Letters notation costs less than staff and is useful alone.
6. **Jam sheet:** staff notation, bass clef, Me/Guide, count-in, tempo range, key shift, instrument pitch.
7. **Instrument views:** keyboard strip first, then guitar fretboard.

Steps 1 to 4 make Remix; 5 to 7 make Jam. They don't depend on each other after step 1, so either can be built first. Jam is bigger.

## Risks
- **Phone width for six stones and five strips.** Both have fallbacks: three stones plus a long press; narrower strips with a horizontal swipe if 68 px is too tight.
- **Audio graph complexity.** Six punch-ins in the master chain can add latency or noise. Keep them as one shared chain, bypassed at rest; check CPU on the iPad, the weakest device in the earlier phone tests.
- **Notation drawing.** Beaming, ties and rest placement are the fiddly part. The letters style and a simple fallback (no beams, flags only) keep it shippable while the staff is refined.
- **Chart sync with Bluetooth audio.** Wireless headphones delay audio but not the screen, so the chart would run early. A single "audio delay" offset (the timing calibration dropped from Polish) may be needed for Jam in particular.
- **Transposing the backing** may touch every generator in `theory.js`; check how the key is kept before promising it.

## Open questions
- **Names:** Compose / Remix / Jam in English; Polish names to choose (for example Układanie / Miks / Granie razem).
- **Should Remix be recordable?** The song recording was dropped to keep Loom a toy. A short "capture my last remix as a new song" (the punch-ins baked into a copy) could be the non-destructive version; or never.
- **Should punch-ins be playable from Compose** (for instance with a shake or a two-finger touch), or only in Remix? Proposed: only in Remix.
- **Listening to the player:** pitch detection from the microphone, lighting the notes you actually play and marking the ones that fit the chord. Large and risky (latency, noise, permissions), so not in this plan; kept as a later idea.
- **Printing/exporting the sheet** from Jam, for practice away from the screen. Later.
- **Does Jam need its own mood and tempo defaults,** such as a Kindle option "for jamming" that favours a sparse lead and clear chord changes? Probably yes, and cheap.
