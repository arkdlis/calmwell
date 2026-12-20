# Calmwell Neumes: game design

**A puzzle game about a people who hear every sound by its place against home.** You work out their notation from examples, as in a linguistics olympiad, and play it on a rail of chimes. Each sign you crack is an idea from music. Each song you read or write trains your ear. By the end you can hear a short tune and write it down, read a line and hear it in your head, and make up little songs with calls, answers and chords that sound right.

Kind: **Music** (last in the launcher's Music row). Size: **2 to 3 hours**, 54 puzzles in 13 groups. Save key `calmwell:neumes`. Code: [`src/neumes/index.html`](../../src/neumes/index.html).

Status: prototype 5, built from this doc. A few parts aren't built yet; they're listed under Next step ideas.

## Pillars
1. **Relations, never absolutes.** There are no note names, frequencies or tempo numbers. Every note is written by its place against home, and every length by its relation to the pulse. Each puzzle has its own home pitch and the player's own pace, so absolute pitch and a metronome are no help.
2. **Familiar sounds, exotic writing.** The tuning and songs are ordinary. All the strangeness is in the writing, which is still easy to grasp once found. It is a language, and a natural one.
3. **Sound before sign.** Each idea is first heard in a song, then worked out from the marks, then recognised by ear, then used to make music. This order comes from Kodály, who built his method on how people learn folk music.
4. **It has to sound good.** Every line is part of a song: catchy, repeating, coming to rest. You never read or write random notes.
5. **Never told, always found.** The game never explains a mark. Task lines say what to do ("Play the open line", "Write what you hear"), never what anything means. Hints point at evidence ("Compare the first two lines"). An idea gets its plain name only once its group is solved.
6. **Calm.** There is no timer, penalty or score. If you're stuck, go to another group and come back.

## The way of hearing
These people hear every note by its relation to **home**, the note where a song comes to rest. They write that relation, not a move from the note before. Their songs start in **five notes** (the major pentatonic: do re mi so la). Any of these sound good together, so a beginner can't play a wrong-sounding note. Later come the two notes they hear as **leaning**, which pull toward their neighbours. Their rhythm is spoken rather than counted: quick and long against a steady pulse, with no tempo.

The steps between neighbouring notes are **not equal**. In the five-note ladder, some neighbours are a whole step apart and others a step and a half (mi to so, la to home). The game makes a point of this: the same difference in marks sounds near in one place and wider in another. Players learn the sound of each note against home, not a count of equal steps.

## The script
### Pitch
| Mark | Meaning | Solfège |
| --- | --- | --- |
| Ring | home | do |
| Stem with one to four strokes | the 1st to 4th rung above home on the five-note ladder | re, mi, so, la |
| Dot above / below | the same note an octave higher / lower | do', la, so, … |
| Hook on a stem | the note that fills the wide gap above that mark: a leaning note | fa (on mi), ti (on la) |
| Bind (a stroke joining the feet of marks) | these notes sound together | chords |

The marks are built from parts that combine: more strokes is higher, the ring is zero, a dot moves a mark an octave, and a hook fills a gap. So the game can ask about forms you have never seen (see Discovery).

### Time
Marks sit on a baseline, one per pulse.

| Mark | Meaning | Kodály |
| --- | --- | --- |
| A plain mark | one pulse | ta |
| A beam over two marks | two quick notes in one pulse | ti-ti |
| A tail after a mark | held for one more pulse | ta-a |
| A tick in an empty slot | a silent pulse | rest |
| A notch | end of a phrase | |

Until the Pulse group is found, every mark takes one even pulse and none of these marks appear.

### Form
| Mark | Meaning |
| --- | --- |
| Loop | again: everything back to the last notch (or the phrase before, when the loop opens a phrase) |
| Loop with a stroke up / down | again, every mark one rung higher / lower. Because the rungs are uneven, the copy keeps its shape but changes colour |

Form marks make written songs short and show how folk songs are built: a phrase, its repeat, its echo higher, an answer.

## Discovery
The script is decoded the way a linguistics olympiad problem is: by comparing examples until a rule fits. Each group gets its moment of discovery before its listening practice, and the decoding gets harder as the marks start to combine.

- **Each group opens with a decoding puzzle (Decipher).** You get a few lines with their sound, built as **minimal pairs**: lines that differ by one mark, or one feature of a mark. The new mark's meaning only shows up when you compare them. No single example gives it away, and a simple wrong theory fits the first pair but not the last.
- **Combining marks lets the game ask about forms you haven't seen (Predict).** One stroke before you've heard re. A hook on la once you know the hook on mi. A dotted mark in a new octave. Loops past the top of the ladder: la moved a rung up becomes a dotted ring. Some forms are missing, and working out why is part of the puzzle: there's never a hook on the ring, one stroke or three, because the step above them is too narrow to hold a note.
- **Grammar, not just vocabulary (Parse).** Some marks have a reach: a loop repeats back to the last notch, a bind holds its neighbours together, and a loop with a stroke shifts by rungs, so its copy changes colour. Puzzles give a line and two or three recordings that read it differently, and ask which one is right. These stay puzzles after every mark is known.
- **Then hear and use it.** After decoding, a group's remaining puzzles train the ear and put the idea to work. Reading should become fluent; the fresh puzzles come from the next new mark and from new combinations.

## The chimes
- A rail of **chimes**, low to high, unlabelled, each ringing with a long, clear bell tone. The **home chime** is warmer and carries the ring sign on the rail.
- **The rail grows with you.** It starts with a single chime, home, and new chimes are hung as you discover their marks. A puzzle hangs home, the chimes its lines need, and the found notes between and just around them: at most twelve.
- **Chimes are spaced by their real distance:** a whole step close, a step and a half wider, a half step almost touching. The shape of the ladder is visible without giving away which chime is which.
- **Together:** chimes struck within about 150 ms count as one chord. The Together button (press, tap the notes, release) is the one-finger fallback.
- **Playing is listened to, not submitted.** The game listens to the last notes you played. When they match the line (or make a good answer), the puzzle is solved. Rhythm is judged against your own pace: the game estimates your pulse from your taps and hears each gap as quick, one pulse, long or silent, with generous tolerance.
- The rule on screen: **chimes visible means play; keyboard visible means write.**

## Hearing aids that fall away
Hearing intervals is the hard part, so the game gives a lot of help and removes it slowly, one group at a time:
- **Arcs.** When two notes sound in turn, a thread of light arcs between two motes. The span grows with the distance and the thread bends up or down with the direction. It appears at a random spot, so it never shows which chimes rang.
- **Swaying chimes.** The chime that rings sways and glows.
- **The drone.** A soft drone holds home under early puzzles and fades later, so you learn to keep home in your ear.
- **The drum.** In the Pulse group a soft drum keeps the pulse under every line.

Each group moves through three stages: **hear and see** (chimes sway, arcs show), **hear and arc** (arcs only), and **hear only**. The marks still light as they sound.

## Songs
Every line is part of a song. **Each group has its own song,** heard whole as the reward when the group is discovered (and again from the Hear its song button). The song then goes in the notebook.

Songs follow folk rules: a short motif, repeated or echoed; two or four phrases; a call that ends open and an answer that comes home. They use only the notes found so far, and they have rhythm once the pulse is found. Most are written for the game. A few are well-known public-domain children's and folk tunes, so a familiar melody sometimes appears from the marks.

## Map and groups
The map is a map of ideas: seals joined by threads. After The call it splits in two, **pitch** (The ladder) and **pulse**, which meet again at The gap; after that three paths open. A group shows only its new mark until it is finished. Then it shows its name, its song and one line about the idea. Later puzzles sometimes use a mark from a group you haven't finished. Nothing says so; go and learn it, then come back.

| # | Group | New | Puzzles | The wrong theory it breaks | Needs |
| --- | --- | --- | --- | --- | --- |
| 1 | **Home** | ring, drone | Read, Play back, Write: nothing but home, two to five times | – (home is where everything starts, and the only chime) | – |
| 2 | **The call** | so, mi (3 and 2 strokes) | Decipher, Predict (two strokes), Read, Write, By ear | "a mark is a fixed sound" (home moves from puzzle to puzzle) | 1 |
| 3 | **Pulse** | beam, tail, rest | Tap ×3 (one chime, a mark each), Read (Rain, rain), By ear | "the beam means louder" (two notes share one pulse) | 2 |
| 4 | **The ladder** | 4 strokes | Predict, Read, Fill, By ear | "each stroke is the same distance" (so to la is nearer than mi to so) | 2 |
| 5 | **The gap** | 1 stroke (re) | Predict, Read (Hot cross buns), Write, By ear | – (fills the five-note ladder) | 3, 4 |
| 6 | **Steps and skips** | – | Sort, Sort (sound only), Match, By ear | "one stroke apart is always a step" | 5 |
| 7 | **Call and answer** | notch | Sort (open or rest), Answer, Answer, Compose | "any ending will do" | 5 |
| 8 | **Octaves** | dots | Decipher, Sort (same note? sound only), Predict, By ear | "a dot is a new note" (it sounds like the same one) | 5 |
| 9 | **Together** | bind | Decipher, Sort (bright or dark), Write, By ear | "every chord sounds alike" | 6, 8 |
| 10 | **Again** | loops | Decipher, Parse (how far a loop reaches), Decipher (shifted loops), Predict (a loop past la), Answer | "the echo moves every note by the same distance" | 7, 8 |
| 11 | **Dark home** | – | Sort (which home), Read, By ear, Compose (a lullaby) | "home is always the ring" (some songs rest on low la) | 8, 9 |
| 12 | **Leaning** | hooks (fa, ti) | Decipher, Predict (the other hook), Sort (rub or rest), Mend, Answer (end on home's chord) | "a hook leans back to its mark" (ti goes on up to home) | 7, 9 |
| 13 | **Rounds** | – | Round (a short one), Round (Frère Jacques), Compose (finale) | – | 10, 12 |

What the player can do after each stage:
- **Groups 1–6:** hold home in the ear, tell steps from skips, and hear each of the five notes against home.
- **Groups 3 and 7:** feel pulse, quick and long, and phrases that ask and answer.
- **Groups 8–11:** hear octaves, bright and dark chords, sequences, and the minor colour of a song resting on la.
- **Groups 12–13:** hear tension and release, a leaning chord resolving home, and two voices against each other.

## Puzzle formats
| Format | You get | You give | Trains |
| --- | --- | --- | --- |
| **Decipher** | minimal pairs of lines with their sound, and an open line | the open line, played or written | deducing a new mark |
| **Predict** | lines, and a form you've never seen or heard | that form, played | deducing how marks combine |
| **Parse** | a line using loops or binds, and two or three recordings | the recording that reads it right | the grammar of the script |
| **Play back** | a phrase, heard (no marks) | the phrase on the chimes | ear and memory (Kodály's echo singing) |
| **Read** | marks | the song on the chimes | hearing marks in your head |
| **Write** | a phrase, heard, with aids | the marks | naming what you hear |
| **By ear** | a phrase, heard only | the marks | dictation |
| **Tap** | rhythm marks on one chime | the rhythm, against your own pulse | pulse, quick and long |
| **Fill** | a song with one blank, heard with a silence there | the whole song played, with the note that fits | musical sense |
| **Sort** | marked examples and open lines | the same marking for the open lines | finding the rule |
| **Match** | lines and recordings | the pairs | holding several readings at once |
| **Mend** | a line with one wrong mark, and how it should sound | the fix | close listening |
| **Answer** | a call | an answer on the chimes | cadence, phrase |
| **Compose** | a short brief | a whole song | musicality |
| **Round** | a song, played by the game | the same song, entering a phrase later | hearing two voices |

The **script keyboard** (Write, By ear, Mend, Decipher when written) has keys only for the marks found so far: the ring and each stroke count, rest, notch and loops. Modifiers work like Shift on a phone: dot, hook, bind, beam and hold each apply to the next mark.

## Judging music
Answer and Compose accept anything with the right musical properties, all computed from the notes:
- **A call ends open,** away from home (so, re, la, or low ti). The game's calls always do, so an answer has a clear job.
- **An answer is the call's partner.** It has as many notes as the call, starts the way the call started (its first two notes) and **comes to rest on home**, or on home's bright chord in Leaning. This is the folk period, and it is why an answer sounds like it belongs.
- **Compose** splits what you play into phrases at pauses. Briefs combine what the groups taught: a call that ends open and its answer; a lullaby that rests where the Dark home songs rest; a call ending on a leaning chord (one holding ti) and an answer ending on home's bright chord.
- **Rounds** check the notes, the rhythm against your pace, that your pace is close to the song's, and that you came in as its first phrase ended.
- When something is off, the message line names the first problem in plain words: "Not quite: the answer should start the way the call did." In Fill, your note is played in the song so you hear why it doesn't fit.

## The game's words
Before a group is finished, the game uses only plain words: puzzle, line, marks, chimes, map, song. Once a group is finished, its idea is named and used from then on: call, pulse, quick, long, home, step, skip, phrase, answer, octave, together, bright, dark, again, lean, round. The **notebook** keeps each discovered group's name, its idea in one plain sentence and its song, and the solved lines of groups still in progress.

## Sound
- **Chimes:** bell tones with a strong fundamental, a quiet octave and twelfth, an instant attack and a long ring. Clean tuning, so a rub beats only because of the interval itself.
- **Second voice:** a soft wooden tone for the game's calls and for the other voice in rounds, so the two can be told apart.
- **Pulse:** a soft frame drum, under the Pulse group's lines, rhythmic songs and rounds.
- **Drone** on home under early puzzles, fading later.
- **Home moves:** each puzzle picks a home within a comfortable band, never far from the previous one.
- A solved answer or composition is played back from far away: darker, panned and wetter.

## Look
- Calmwell's dither, dark and warm, on the fine pixel grid, over the slow fog, kept quieter behind puzzles and the map. The scene draws the objects; marks, text and touch targets are sharp on top.
- **A puzzle** keeps its places: the lines on a lit **stone tablet** at the top, the task line under it, motes and arcs in the middle, and the chimes or keyboard at the bottom, near the thumbs. The open line glows, sounding marks light one by one, and a solved line plays back with its marks lighting.
- **Chimes** are metal tubes on strings from a bronze rail, longer for lower notes, swinging like pendulums when struck.
- **The map:** dithered seals with sharp rims, asleep, open or discovered. Threads glow into open groups.
- Solving bursts light from the stone and the chimes run up the home chord. Discovering a group plays its song.

## Devices
Tablet first; phones in portrait. The growing rail helps phones: early puzzles have one to five chimes. Late puzzles go up to twelve, which still needs testing at 360 px (a shifted view around home, or two staggered rows). Multi-touch for chords, with Together as the fallback. Pointer Events throughout; no hover-only features.

## Risks
- **Too easy with few chimes.** Read is close to mapping marks to positions; the ear work is in Write, By ear and Play back, which each group must contain.
- **Rhythm on touch.** If judging against the player's own pace proves unreliable, rhythm is read and written but not judged when played.
- **Familiar tunes guessed rather than read.** That's fine, because recognising one is the reward. They are kept to a few.
- **Judging musicality by code.** Each check is a property a group taught, named plainly when it fails.
- **Length.** 13 groups is more than the last build had. If it drags, Octaves can fold into The gap, and Again into Call and answer.

## Open questions
- Whether solfège names appear at all, or only the game's marks and plain words.
- Whether a song played back with your own rhythm should have its tempo kept or evened out.
- Whether rounds are playable on phones.

## Next step ideas (for review)
- **The rail as free play:** after Home, the found chimes over the drone and an optional pulse, with what you play written in the script as you play it. Phrases you like kept in the notebook.
- **Reference songs:** tapping a pair of notes in the notebook plays the song it was first met in, in the current home.
- **Consonance in motes:** notes sounding together make motes drift steadily when restful and flicker when they rub.
- **Answers that match rhythm too,** and contrasting answers in later groups (only length and rhythm match).
- **A new chime hung with a small ceremony** when its mark is found; pitch and pulse threads drawn as two strands braiding on the map.
- **Hidden lines:** familiar tunes written into the map's borders, read for fun.
- **Drone on home and so** (a bagpipe fifth) as the culture's accompaniment in later songs.
- **Listening stones:** an endless calm round of intervals and short dictations for practice after the story.
- **Phrases that mean things.** Not only does the script write music; the music says something. Short phrases are this people's signals: "where are you?", "here", "come home", "night is falling". The danger is a cipher of arbitrary meanings, which is the lore trap again. The rule that could make it work: **a phrase's meaning follows from how it sounds**, so learning the meanings is learning musical expression:
  - A question ends open; a statement comes home.
  - Rising is calling out or going away; falling to home is coming back.
  - Resting on the dark home is night or sorrow; leaning notes are longing; a rub is warning.
  - Again a rung higher is "more" or "further"; quick notes are urgency, long ones calm.

  Puzzles: decode a message from its phrases (the olympiad side), and answer a message with a fitting phrase. Compose briefs become messages ("call the herd home as night falls" means: a falling answer that rests on the dark home). They are judged by the same musical properties as now. Precedents: Solresol (a 19th-century language built from the seven note names, with opposites made by reversal), whistled languages, talking drums, herding calls (kulning), bugle calls.
- **A second script.** Late in the game, another people write the same songs as moves (direction and distance from the note before: the previous build's marks). You decode it by lining up songs you know in both scripts, then translate between them. It brings decoding back when the first script is fluent, and it trains hearing intervals between notes alongside notes against home.
- **Worn tablets:** lines with marks worn away, rebuilt from the song's structure (loops, call and answer) and the sound.
- **Your own guesses in the notebook:** pin a label to a mark before its group names it.
- **Mirror:** a form mark that turns a phrase upside down.
- **Four-note chords** and a second leaning chord.

## History
- **Slices 1–2:** a linguistics-olympiad puzzle about a fictional people's notation, with lore first, a step sequencer and note lengths. The lore took over and the rhythm wasn't compelling.
- **Prototypes 3–4 (built):** no lore and pitch only. Marks were moves from the previous note, counted in scale steps on the major scale, played on twelve chimes, in ten groups (Direction to Call and answer).
- **Prototype 5 (built, this design):** playtesting showed too little interval hearing, answers that felt random (any phrase ending home), and marks that trained chaining intervals rather than hearing against home. Marks now name each note's place against home (Kodály's movable do), start pentatonic, bring rhythm back as relational quick and long, build lines from songs, and make calls end open so answers have a job. Decoding was strong at first but faded once the marks were known, so most groups now open with a decoding puzzle, and combinations and grammar keep it going. Home moved to the very first lesson: nothing but home, repeated, before any other mark.
