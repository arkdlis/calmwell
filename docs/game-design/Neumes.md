# Calmwell Neumes: game design

**A puzzle game about an unknown music, where every instrument writes its part its own way.** You get a few written lines and their sound, and you work out how the writing works, as in a linguistics olympiad. Each group teaches one instrument's script from examples alone. Knots then ask for several scripts at once, so what you learned combines, as in The Witness. Along the way you learn to hear notes against home, moves between notes, and strokes in time.

Kind: **Music** (last in the launcher's Music row). Size: **about 2 hours**, 45 puzzles in 11 groups. Save key `calmwell:neumes`. Code: [`src/neumes/index.html`](../../src/neumes/index.html).

Status: prototype 6, built from this doc.

## Pillars
1. **Never told, always found.** No text explains a mark. Lines that differ by one mark, and lines heard side by side, are the only teacher. Task lines say what to do, never what anything means.
2. **One instrument, one script.** A script fits its instrument's job, so the scripts differ for a reason, and each asks for its own kind of listening.
3. **Rules combine.** A new mark is often two known parts together, and its sound can be predicted. Knots mix scripts in one score.
4. **Hear more than perform.** Recognising is the main act: choosing a recording, writing what you heard. Playing is kept to short lines.
5. **Foreign, not familiar.** A tuning of its own, original melodies, instruments with jobs. A culture you hear, with no story told.
6. **Musical.** Every line should be pleasant to hear and worth humming.

## The music
- **Tuning:** five notes to the octave with no half steps and no third: home, a whole step, a fourth, a fifth and a sixth (like the Japanese yo scale), in pure ratios. Notes ring long and overlap, so every pair has to sound well together: here any two make an open, beat-free chord, and with no third the music is neither major nor minor. Nothing holds home underneath: the tunes establish it by coming back to it, and the gong's overtones sit on home and its fifth. Behind the music there is only soft wind.
- **Cells:** every script is written in cells of equal time. A mark starts a sound in its cell; an empty cell, a low dash, starts nothing. A chime rings until the next one, so how long a note lasts is never written, and one sound has one spelling.
- **The cycle:** the gong marks out cycles under the other parts; its strokes are heard against what plays above them.

## The scripts
| Instrument | What it writes | Marks |
|---|---|---|
| **Chimes** | each note's place against home | a ring for home; a stem with one to four strokes for the rungs above |
| **Flute** | moves from the note before, starting at home | a rising or falling slash with strokes for how far; a level stroke for the same note again; a dash to hold; a breath mark to stop |
| **Pipes** | pipe lengths | a bar standing on the line; the longer the bar, the lower the note |
| **Drum** | strokes | a deep stroke, a sharp stroke; two in one cell are twice as fast |
| **Wood** | how to play around the chimes' line | one sign before a line of chime or pipe marks: every note is followed, half a cell later, by itself, the rung above, the rung below or the octave above; signs combine |
| **Gong** | where its strokes fall in the cycle | a large ring with a centre |

A flute line can climb past the top rung into the next octave: the moves keep counting.

## Discovery
- **Decipher:** a few lines with sound, then one to play, write or choose. Minimal pairs make the meaning visible.
- **Predict:** a mark never seen, made of known parts: four strokes after three, a sign that joins two known signs, moves that run past the octave.
- **Combine:** knots ask for two scripts at once: translate a line, put a wood sign over pipe bars, hear a flute phrase against the gong.
- **Examples only when something is new.** A puzzle shows example lines only when it brings in a mark, sign or pairing. Once nothing new appears, it goes straight to the task: hear and write, play it back, match recordings. The notebook is the reference.

## Puzzle formats
| Format | Given | You give | Trains |
|---|---|---|---|
| **Decipher** | lines with sound, one open | the open line, played, written or chosen | finding the rule |
| **Predict** | a line with a new mark | its sound, played or chosen | extending the rule |
| **Play back** | a phrase, heard only | the phrase on the chimes | memory, pitch |
| **Write** | a line, heard, with aids | its marks | naming what you hear |
| **By ear** | a line, heard only | its marks | dictation |
| **Which** | a line and three recordings | the recording it describes | reading in your head |
| **Match** | lines and recordings | the pairs | holding several readings |
| **Translate** | a line in one script, read, not heard | the same music in another; Check plays what you wrote | both scripts at once, in your head |
| **Loop** | a short score playing round and round | its parts, one at a time | hearing a part inside the music |

**Loop.** The score loops without a break. Each turn plays the parts given and solved, and the part being written: as the score has it (Listen), then, once you have marks, as your marks (Yours), turn about. A turn of yours that sounds like the score locks the part into the loop and opens the next; there is no Check. Typing only ticks, so the music isn't broken. When every part is in, the whole score loops a few more times. Parts start with the cycle (gong, drum) and end with the tune, so the music builds up as you solve.

**Several lines a screen.** By ear gives two or three short lines, each a little harder than the one before, rather than one long line: a long line gets written half at a time anyway, with replays in between. The next line opens, and plays, once the line before is right; the lines still to come wait faintly below, so you see how far there is to go.

## Map and groups
| # | Group | What it teaches | Needs |
|---|---|---|---|
| 1 | **Home** | the ring alone, and empty cells | – |
| 2 | **Chimes** | strokes count rungs up from home; the uneven ladder | 1 |
| 3 | **Drum** | deep and sharp strokes, quick pairs | 1 |
| 4 | **Flute** | moves, holds and breaths | 2 |
| 5 | **Pipes** | longer is lower | 2 |
| 6 | **Wood** | signs that play around a line, and a sign made of two | 2 |
| 7 | **Gong** | strokes and empty cells under another part, heard and written | 2, 3 |
| 8 | Knot: **Two scripts** | translating between chimes, flute and pipes; moves past the octave | 4, 5 |
| 9 | Knot: **Woven** | wood signs over pipe bars | 5, 6 |
| 10 | Knot: **Flute and gong** | flute phrases against the gong | 4, 7 |
| 11 | Knot: **All together** | full scores | 8, 9, 10 |

A group is discovered when its puzzles are solved. Only then do its name and a one-line summary appear. The **notebook** keeps them with every line of the puzzles you solved, playable, and opens from the top bar at any time, in a puzzle too.

## Progression
- **One new thing per puzzle.** Every mark, sign or pairing gets examples the first time it appears; recognition puzzles (Which, Match) never bring in anything new.
- **Each group runs learn, use, master.** It opens with Decipher or Predict and full aids, uses the script in a different way in the middle (recordings, translating, playing back), and ends with By ear and no aids.
- **Varied middles.** Groups end alike but differ in the middle: Chimes and Wood use recordings, Pipes translates from the chimes, Flute and gong plays a phrase back.
- **Hard by length, not by surprise.** By ear gives short lines that grow; a finale writes the parts of a score one at a time rather than all at once.
- **Bosses.** Groups that combine instruments end on a Loop: Gong, Flute and gong, and the last puzzle of the game, which builds a four-part score.
- **Play short, hear long.** Lines played on the chimes stay at five notes or fewer; long lines are heard and chosen.

## Puzzles
Every puzzle by group. **Examples:** lines given with their sound before the task. **Task:** what you give, lengths in cells; "then" marks lines written one after another on one screen. **Aids:** 1 chimes sway and motes rise, 2 motes only, 3 sound only.

| # | Format | Introduces | Examples | Task | Aids |
|---|---|---|---|---|---|
| **Home** | | | | | |
| h1 | Decipher | the ring is home | 2 | play 3 | 1 |
| h2 | Play back | lines heard, not seen | – | play back 4 | 1 |
| h3 | Write | the empty cell | 2 | write 6 | 1 |
| **Chimes** | | | | | |
| c1 | Decipher | three strokes, rung 3 | 3 | play 5 | 1 |
| c2 | Predict | four strokes, never seen | 2 | play 4 | 1 |
| c3 | Decipher | two strokes, rung 2 | 2 | play 5 | 1 |
| c6 | Decipher | one stroke, rung 1 | 3 | play 5 | 1 |
| c4 | Which | recordings | – | a line of 5, 3 recordings | 2 |
| c5 | By ear | – | – | write 3, then 5, then 6 | 3 |
| **Drum** | | | | | |
| d1 | Decipher | deep and sharp strokes | 3 | write 4 | 2 |
| d2 | Predict | two in a cell; a mixed pair, never seen | 3 | write 4 | 2 |
| d3 | Match | matching | – | 3 lines of 4, 3 recordings | 3 |
| d4 | By ear | – | – | write 4, then 4, then 6 | 3 |
| **Flute** | | | | | |
| f1 | Decipher | same note, moves of 3 | 3 | play 4 | 1 |
| f2 | Decipher | moves of 1 and 2 | 2 | play 4 | 1 |
| f3 | Decipher | holds and breaths | 3 | write 6 | 2 |
| f4 | By ear | – | – | write 3, then 4, then 6 | 3 |
| **Pipes** | | | | | |
| p1 | Decipher | longer is lower | 3 | play 4 | 1 |
| p2 | Predict | bars for rungs 1 and 4, never seen | 2 | play 5 | 1 |
| p3 | Translate | chimes into bars | the source | write 6 | 2 |
| p4 | By ear | – | – | write 3, then 4, then 6 | 3 |
| **Wood** | | | | | |
| w1 | Decipher | the twin sign | 2 | choose a line of 4 from 3 recordings | 2 |
| w2 | Decipher | the up sign | 2 | choose a line of 4 from 3 recordings | 2 |
| w3 | Decipher | down and octave signs | 2 | match 3 lines of 3 to 3 recordings | 2 |
| w4 | Predict | a sign made of two | 3 | choose a line of 3 from 3 recordings | 3 |
| w5 | By ear | – | – | write the chimes under a sign: 2, then 3, then 4 | 3 |
| **Gong** | | | | | |
| g1 | Write | the gong under chimes | 2 | write the gong, 8 | 2 |
| g2 | Match | where the gong falls | – | 3 scores of 6, 3 recordings | 2 |
| g3 | Which | – | – | a score of 6, 3 recordings | 2 |
| g4 | By ear | – | – | write the gong: 4, then 6, then 8 | 3 |
| g5 | Loop | building a score in a loop | gong given | write the drum, then the chimes; 8 each | 2 |
| **Two scripts** | | | | | |
| t1 | Translate | chimes to flute | the source | write 6 | 2 |
| t2 | Translate | flute to pipes | the source | write 5 | 2 |
| t3 | Predict | moves past the octave | 2 | play 4 | 1 |
| **Woven** | | | | | |
| v1 | Decipher | wood signs over pipes | 2 | choose a line of 3 from 3 recordings | 2 |
| v2 | By ear | – | – | write the pipes under a sign: 3, then 6 | 3 |
| v3 | Which | – | – | a line of 6, 3 recordings | 3 |
| **Flute and gong** | | | | | |
| l1 | Match | flute against the gong | – | 3 scores of 6, 3 recordings | 2 |
| l3 | Play back | a phrase heard against the gong | – | play back the flute, 4 notes | 2 |
| l2 | By ear | – | – | write the flute: 4, then 6 | 2 |
| l4 | Loop | – | – | write the gong, then the flute; 8 each | 2 |
| **All together** | | | | | |
| a1 | Which | three-part scores | – | a score of 9, 3 recordings | 3 |
| a3 | Which | wood in a full score | – | a score of 8, 3 recordings | 3 |
| a2 | By ear | each part in turn | – | write the flute against the drum (4), the drum against the flute (6), the gong under both (6) | 3 |
| a4 | Loop | – | gong given | write the drum, the pipes, then the flute; 8 each | 2 |

## Judging
- **By sound, not spelling:** a written line passes when it sounds like the target.
- **Playing:** the chimes listen to your last notes; order and pitch count, rhythm doesn't.
- **Choices** (Which, Match) are checked when you press Check.
- **Loops** judge themselves: a part locks after a turn of yours sounds like the score.
- After two misses in Decipher or Predict the task line adds one hint: compare the lines and listen for what changes where the marks change.

## Hearing aids
Each puzzle has a level: the chimes sway with the lines and motes rise with each note; motes only; sound only. Nothing draws the size of a move: intervals are heard, not shown.

## Input
- **Chimes** hang only the notes a puzzle needs, plus found ones around them, spaced by their real distance. On a computer keyboard, the row A S D F G H J K L plays them left to right.
- **Keys for everything:** writing types the letter shown on each mark's key (A S D F … then Z X C …), with Backspace, arrows, Space to play the line and Enter to check; 1 to 3 play the recordings; Enter moves on after a solve. Letters show only when there is a keyboard: no device reports one, so they appear with a mouse, or from the first key pressed.
- **Writing:** a keyboard of the script's marks met so far. Each mark sounds as you place it, in its place in the line.

## Sound
- **Chimes:** bell tones with a long ring. **Wood:** short, dry and bright. **Flute:** breathy, held until the next mark. **Pipes:** airy and short. **Drum:** a deep and a sharp stroke. **Gong:** low, slow and inharmonic.
- No drone: only soft wind behind the music. Each puzzle picks its own home within a comfortable band.

## Look
- Calmwell's dither, dark and warm, over the slow fog. The scene draws the objects (stone tablet, chimes, seals); marks, text and touch targets are sharp on top.
- **A puzzle:** the lines on a stone tablet at the top. A line with several parts is a small score with its cells aligned. Under it the task line, the motes, and the chimes or keyboard at the bottom.
- **The map:** seals for groups and threads between them; knots are drawn as knots, where their threads meet.

## Devices
Tablet first; phones in portrait. Rails stay small. Pointer Events throughout; a keyboard plays, writes and checks.

## Risks
- With no third, the scale may sound more open and generic than foreign.
- With no drone, home is only as clear as the tunes make it; when each puzzle moves home, the first notes may feel unanchored.
- Wood's quick notes are hard to tell apart at first, so its puzzles lean on Which and Match.

## Open questions
- **One instrument per group, or is that too neat?** The prototype ties each script to an instrument. Alternatives:
  - Scripts by idea rather than instrument: one for places, one for moves, one for time, any of which an instrument may use.
  - Instruments come later: groups teach scripts on the chimes alone, and instruments arrive in the knots as voices in a score.
  - Fewer instruments, each with two or three scripts that grow over the game, like dialects.
- **Which tuning?** The prototype uses a pure yo-like pentatonic (no half steps, no third), chosen because sustained notes overlap into chords. Alternatives:
  - A neutral third (halfway between minor and major), tried in the first build of prototype 6: foreign on paper, but in long overlapping notes it sounded detuned.
  - Plain major pentatonic in pure ratios: just as consonant, but familiar.
  - A real non-Western mode with half steps, such as a Ryukyu-like scale (do mi fa so ti) or a Japanese in scale: more colour, but the half steps clash when notes overlap, so notes would need shorter rings.
  - Dorian or Mixolydian over a drone: folk-like and least foreign.
  - A slendro-like tuning of about five equal steps: most foreign, hardest to learn intervals in.
  - Different modes for different instruments or groups, as moods.
- **How should rhythm come back?** The prototype writes time as equal cells, with rhythm in the drum's strokes and in where marks sit. Alternatives:
  - Leave rhythm out for now and keep pitch the focus; cells only order the notes.
  - Rhythm as its own module after pitch, with longer cycles and grouped meters (7 as 2+2+3).
  - Rhythm only through the gong cycle, with no drum script.
- Does the cycle want its own picture (a ring) rather than a line?
- How long do the flute's moves stay a challenge once read fluently?
- **How should a Loop compare your part with the score?** The prototype alternates turns (Listen, then Yours) and locks a part by itself. Alternatives:
  - Both at once: the score and your marks play together, and a wrong mark is heard as a clash; quicker, but muddier.
  - Your marks only, with the score's part silent: you fit a part to what the others play; hardest, and closest to playing in a band.
  - A Check button instead of locking by itself: more control, less flow.

## Next step ideas (for review)
- **Context marks:** a note that bends up on the way up and down on the way down, found from examples (as in raga and makam practice).
- **Phrases that mean things:** a small vocabulary of signal phrases whose meaning follows from how they sound (open or resting, rising or falling). Waits on a lore decision.
- **Home moves:** a mark that shifts home mid-piece, with the chimes' marks following it.
- **Worn tablets:** lines with marks worn away, rebuilt from the other parts of the score.
- **Free play** on the found chimes over the gong cycle.
- **Your own guesses** pinned to marks in the notebook.
- **A tuning switch for playtests:** the same puzzles in the yo-like tuning, plain pentatonic and a mode with half steps (with shorter rings), to hear which feels foreign but still musical.
- **Grouped meters:** a drum script whose cycle is written in groups (2+2+3), heard as a limp, found from examples.
- **Landing, heard rather than counted:** a soft pulse through the cycle so the gong is felt coming; three recordings start a repeated phrase in different places and you pick the one that lands. Replaces a counting version (place a phrase played three times so it ends on the gong) that played as arithmetic over silent cells.
- **Instruments as voices only:** a build where every group uses the chimes, and instruments appear first in knots, to compare with one instrument per group.

## History
- **Slices 1–2:** a linguistics-olympiad puzzle about a fictional people's notation, lore first, with a step sequencer. The lore took over; rhythm wasn't compelling.
- **Prototypes 3–4:** no lore, pitch only; marks were moves in the major scale on twelve chimes. Answers felt random.
- **Prototype 5:** one script of places against home, pentatonic, with rhythm marks, loops, chords and rounds over 54 puzzles. Decoding faded once the script was known, the marks mirrored staff notation, tunes were familiar, Write failed on spellings that sounded the same, and Answer and Sort didn't work.
- **Prototype 6 (this design):** a script per instrument, knots that combine them, a five-note tuning with no half steps, original melodies, cells for time, judging by sound, more recognition than performance.
