# Arc

**Status: prototype 1** ([`src/arc/index.html`](../../src/arc/index.html), not on the launcher yet). Working title. Save key `calmwell:arc`.

*Music.* A game about composing a whole song: what makes a chord progression lead somewhere, how a song of a few minutes holds together where a loop of twenty seconds does not. A song is a **walk**: chords are places around home, and you choose where to step next while the music plays. The game plays the notes, so every choice sounds good, and you hear what it did. Each sitting ends with a whole short song, and each walk opens more ground, so songs grow longer and richer as you learn.

## Why this game

Calmwell already has games for hearing, for rhythm, for performing, for looping, and for composing loops ([Loom](Loom.md)). Nothing goes past the loop. The step from a loop to a song is where many amateur musicians get stuck, and it is teachable, because it is made of small, nameable choices: where to go, when to change, how to get there, when to come back.

## Pillars

1. **Hear first, name later.** You learn what a move does by hearing it and trying another. Names (chord numbers, section names) are at most a quiet label, never the way in.
2. **Decisions, not notes.** You choose direction, change and structure. The game plays the notes. A beginner can't make it sound bad.
3. **Every choice is audible.** What it did is easy to hear: tension or ease, a lift, a landing. Choices differ enough to tell apart.
4. **Small to large.** A step, a phrase, a stretch, a song. Early walks are short; later ones join more.
5. **A whole song every time.** Every sitting ends with something you made and can play back.
6. **Nothing is graded.** The game shows what you made and what it does, and leaves the verdict to you.

## The walk

The core loop, at four scales:

| Scale | You choose | It teaches |
| --- | --- | --- |
| **Step** (a bar) | the next place, or stay | where chords lead: away, lean, return |
| **Phrase** (4 steps) | where you stand when it ends | rest and open: a question and its answer |
| **Stretch** (2 or 4 phrases) | at its end: new ground or a stretch you know, and higher, level or lower | form (contrast and return), transitions, energy |
| **Walk** (the song) | when to end, at a waymark | endings that feel finished or hang open |

The music never stops for a choice. Paths from where you stand glow; tap one before the bar ends and the walk steps there on the next bar. Not choosing **stays**: the chord holds another bar, which is a choice too.

## The map: harmony

The map is the land around **home**, a lit house. Each place is a chord of the key; how far it is from home is how far the chord feels from home, and the slope of a path shows its pull. Places are named by the landscape, not by theory.

| Place | Chord (in G major) | Feel | Paths to |
| --- | --- | --- | --- |
| **Home** | I (G) | rest | Meadow, Shade, Ridge |
| **Meadow** | IV (C) | open, a lift | Home, Shade, Stream, Ridge |
| **Shade** | vi (Em) | home in shadow, softer | Meadow, Stream, Ridge |
| **Stream** | ii (Am) | moving on, leads uphill | Ridge, Meadow |
| **Ridge** | V (D) | high above home, leaning down to it | Home, Shade, Meadow |
| *Far ground (later walks)* | | | |
| **Far wood** | iii (Bm) | unsure, far | Shade, Meadow |
| **Old road** | ♭VII (F) | a warm side way | Meadow, Home |
| **Hollow** | iv (Cm) | wistful, borrowed from minor | Home |

- **The Ridge leans.** Standing on it, home brightens and the path down to it is steep, so you see and hear that it wants to go home. Stepping into the Shade instead of home is a turn you hear as a surprise.
- **Paths are authored.** Only moves that sound good exist; long or uphill paths are the more surprising ones.
- Chords are voiced and coloured as in Loom (close voicing, an added note here and there), so any path is smooth.

## Phrases

Every fourth step lands on a **waymark**. Where you stand then ends the phrase:

- **At home:** the phrase rests. The light settles, like a full stop.
- **On the Ridge** (or anywhere away): the phrase is open, like a question; the next one answers.

Nothing asks you to pair them. The first walks are short enough that you hear the difference between a walk that rests at every waymark and one that asks and answers.

## Stretches: form and energy

A **stretch** is a section: 2 or 4 phrases. When one ends, a **crossing** offers what comes next:

- **New ground:** a new stretch, which starts from a place of your choosing (not always home), with its own rhythm and texture, dialled from a seed as in Loom.
- **A stretch you know:** a return. The walk follows your earlier way, glowing ahead of you, and you can step off it anywhere: a return with a change.

And how high: **higher, level or lower**. Height is energy: low ground is pad and bass, higher ground adds the arp, soft drums, then the lead and fuller drums. The change of height chooses the transition:

- **Higher:** stairs. A build over the last bar or two: layers come in, the drums rise.
- **Level:** a footbridge. A short fill, the same layers on the other side.
- **Lower:** a ledge. A drop: most of the music falls away for a beat, then the lower ground lands.

A return to a stretch you know keeps its height, so its crossing follows from where you are.

## The profile: the song's shape

Along the bottom of the screen the walk unrolls as an **elevation profile**, like a hiking map's: time runs left to right, height is energy, each stretch is drawn in its own colour, and a return wears the colour of the stretch it returns to. It shows the form (A B A, a peak before the end) without naming it. The game is named for this arc.

## The tune

From walk 5 you **carry a tune**: a short motif, chosen at the start of the walk from a dial of seeds. The lead plays it fitted to the chords, and inside a stretch the game states, answers and repeats it. At a return you choose how it comes back: **as it was, raised, turned over or stretched**. Its contour is drawn as a small line, so the choices can be told apart before you hear them.

## Ending

At any waymark you can **end here**. Ending at home sounds finished: the last chord rings out and the walk closes. Ending elsewhere is allowed and hangs open, which you hear.

## Going back: editing a walk

After a walk, the map and its profile stay open. Tap any step on the profile to stand there: the song plays from a phrase before it, and the other paths from that step glow. **Try** one to hear the phrase with it; **Before / After** plays the two one after the other; **Keep** takes it. A change inside a stretch that returns asks: **here only** or **every time**. Crossings, heights and the tune's returns change the same way. Every edit can be undone.

## Walks: the progression

Each walk is one sitting and ends with a song. A short line at the top brings in what is new when it first matters, or after a few seconds of hesitation, and never demands anything.

| # | Walk | Opens | Song |
| --- | --- | --- | --- |
| 1 | **First steps** | Home, Meadow, Ridge | one stretch, 4 phrases, about 45 s |
| 2 | **Shade and stream** | Shade, Stream; waymarks that rest or ask | one stretch, 4 phrases |
| 3 | **New ground** | a second stretch, and returning | three stretches (A B A) |
| 4 | **Height** | higher, level, lower; builds, fills, drops | four stretches |
| 5 | **A tune** | carrying a tune, changing it at returns | four stretches |
| 6 | **Far ground** | Far wood, Old road, Hollow, for a contrasting middle | up to six stretches |
| 7 | **Other light** | the land in Loom's other moods (Dusk, Night) | free |

After walk 7, **free walks**: all ground open, up to about 4 minutes. Earlier walks can be walked again at any time. Walked songs are saved on the device as a list, each with its profile as its picture, and replay as they were made.

## Sound

Arc shares Loom's instruments and generators: Bass follows the chord and walks into changes, the arp and drums take each stretch's seeded pattern, the lead plays the tune. Rooted on G (to sit with the Calmwell hum), in Day (major) until walk 7, slow by default (about 76 BPM, so a step is about three seconds). Calm and instrumental: warm pads, soft bass, hand percussion, bells and reeds.

## Look

Calmwell's dither and fog. The map is seen from above at dusk: home lit, places as soft landmarks, paths as faint lines that glow when they can be taken. You are a small light walking between them. The profile is drawn in clean thin lines. Place names show small beside each landmark; chord labels are hidden unless turned on.

## Prototype 1

What is built, and where it differs from the design above:

- **Walks:** 1 First steps, 2 Shade and stream (one stretch of 4 phrases each), 3 New ground (three stretches of 2 phrases, with crossings and height), 4 Far ground (four stretches, all eight places), and a free walk that starts on low ground and ends at a crossing. Heights and crossings come in walk 3 together, rather than in a walk of their own. All walks are open from the start; finished ones are marked.
- **Crossings** appear at the start of a stretch's last phrase, with a choice already made (new ground higher first, then back to the first stretch), so a player who ignores them still gets a song with a shape. New ground starts where you stand.
- **Sound:** Loom's instruments and drum and arp generators, loaded from Loom's own files. Low ground is a warm pad, bass and a sparse arp; level and high ground switch the chords to felt keys and add hand drums and the reed lead. The lead is a motif per stretch, generated bar by bar to fit the chords the player picks. The bass walks into a chosen chord on the last half-beat, so a choice is heard before you arrive.
- **Ending:** a walk ends after its last stretch; the last chord rings out. **Hear it again** replays the walk exactly.
- **Names** in the top bar shows chord labels under the places.
- **Not built:** carrying a tune and changing it at returns, editing a finished walk, saved songs, other moods, choosing where new ground starts.

## Relation to other games

- **[Loom](Loom.md)** makes loops; Arc shares its sound and asks what happens over minutes, not bars.
- **[Neumes](Neumes.md)** trains hearing by working out a notation. Arc has no notation to decode and is about making.
- **[Mandala](Mandala.md)** loops and fades what you play. Arc builds something that stays.

## Risks

- A bar is short to choose in; at slow tempo it should be enough, but new players may feel hurried.
- Two pictures at once (map for harmony, profile for form) may split attention. The map should lead during a walk and the profile during editing.
- With only good paths, choices may all sound alike. The map has to keep the Ridge's pull, the Shade's turn and the far ground clearly different.

## Open questions

- **Step timing.** Default: a step per bar, and not choosing stays. Alternatives: a step per two bars in early walks; the music holding the chord at each step until you choose (calm, but loses the flow); choosing a whole phrase's steps ahead.
- **How much naming?** Default: landscape names on the map, chord labels (IV, C) off until turned on. Alternatives: a label briefly after each step; a short notebook that opens after walk 2 with what each place does; no theory names at all.
- **Who sets the stretch's length?** Default: the crossing offers itself after 2 phrases and again after 4. Alternative: you call the crossing at any waymark.
- **What makes new ground different?** Default: its starting place, height and a seeded texture. Alternatives: each stretch also gets its own small set of reachable places (a chorus as a brighter part of the map), or a different time feel.
- **How much of the tune is yours?** Default: picked from a dial of seeds and varied at returns. Alternatives: hum or tap it (with Hum, see [ideas](_ideas.md)), or shape its contour by drawing.
- **Separate game or a mode of Loom?** Default: separate, with its own walks. A song mode in Loom would be cheaper but lose the progression.
- **Size.** Seven walks plus free play. Build in stages: walks 1 and 2 first (the map, steps, waymarks, Loom's sound), to test whether choosing chords by place is fun and teaches by ear.

## Next step ideas (for review)

- **The high pass:** a key change up a step for a last return, reached by a far path.
- **Learning from a finished song:** walk an authored song's profile, then step off it.
- **Export:** save a walk as audio, or open it in Loom as patterns to perform.
- A song that other games' music can feed into, such as a Hum melody (see [ideas](_ideas.md)).
