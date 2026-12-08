# Calmwell Loom: after prototype 1 (plan, 2026-12-08)

What [Loom.md](Loom.md) describes and prototype 1 doesn't do yet, in suggested build order. Loom.md stays the spec; this adds order, where each piece plugs in, and what still needs a decision. Items marked **Proposal** are not decided.

## Where prototype 1 stands
In `src/loom/`: `theory.js` (music logic), `sound.js` (audio), `engine.js` (transport, capture, undo, save), `index.html` (page). Built: the wheel, five default sounds and main knobs, pads, chord follow, Keep, Clear, Steps, 4 slots with queued launch, Grow and Density, Kindle, 4/4 and 6/4, Undo, autosave of one song, three layouts. Not yet judged by ear or on a device.

Already half in place: songs store `sound` and `wander` per track, and the engine has `setSound` and `setWander`. Neither does anything audible, and neither has a control.

## Step 0: fixes
Anything from testing goes first. Known now:

| Item | Change |
| --- | --- |
| Phone Lead shows 8 rows in Steps, but patterns use 16, so higher notes can't be seen or removed | Steps shows all 16 (scroll or two pages); pads get a low/high toggle |
| Stop leaves a chord ringing for up to 2 bars | `sound.stop()` that releases held chord and bass voices |
| No way to start an empty song | Comes with the Songs sheet (step 1) |
| Accents only from Steps | **Proposal:** leave as is until it is missed |
| Room is a slider, the spec says knob | Reuse the bench knob in the song sheet |
| Arp reaches about C7 on some chords | If shrill, lower the root window in `arpNote` |
| Empty space above the pads on tablets | **Proposal:** the arp and strum strips (step 4) take it on their tracks; elsewhere let pads grow |

## Prototype 2

### 1. Songs sheet
First, because it changes the save format that later steps add to.
- Up to 12 songs: mood, metre, tempo, a few-word auto name, a tiny wheel preview; New, Duplicate, Delete. Full-screen on phones.
- Save becomes `{v:2, current, songs:[…]}` under `calmwell:loom`; the existing single song becomes the first entry.
- Switching songs stops playback and clears Undo history.
- Names: from mood and pace words ("Slow ember"), in both languages.

### 2. Wander
- A small knob per track on the bench. Kindle sets Arp and Lead low, Drums and Bass 0 (today all are 0).
- Applied in the engine when a step is scheduled; the written pattern never changes. Seeded from song, track, slot and pass number, so a song replays identically.
- Notes on beat 1 (and beat 4 in 6/4) never move.
- The `note` event says when a note wandered, so the wheel can draw it off its mark.
- **Proposal:** per track, Drums only rest or echo; Bass and Arp move along chord tones; Lead moves along the scale; Chords only re-voice, so harmony stays as written.

### 3. Three sounds per track

| Track | Added sounds |
| --- | --- |
| Drums | Soft kit, Wood |
| Bass | Pluck (pre-rendered string), Hum (live, filtered saw) |
| Chords | Felt keys (soft FM), Choir (vowel hum) |
| Arp | Kalimba, Glass pluck |
| Lead | Breath flute, Soft lead (gentle saw with glide) |

- Three small tiles on the bench; choosing one is an undo step.
- Render a sound when it is first chosen, not all at start (today `init` renders everything).
- Each sound gets its own two ends for the track's main knob, and is level-matched to the default.
- Soft lead likely has to run live, for the glide.

### 4. Arp and strum strips
- **Arp:** four vertical strips, each the current chord's ladder over two octaves. Hold repeats, slide walks, two fingers alternate; eighths or sixteenths (4/4), quarters or eighths (6/4). The ladder re-forms on chord changes.
- Repeats must be scheduled on the grid by the engine (a "held notes" list read on each step). Today `hit()` only plays at once. Repeated notes go into the capture buffer, so Keep works.
- **Strum:** sliding plays the current chord's notes one by one.
- Chord patterns store pad numbers only, so a strum can't be kept. See open questions.

### 5. Song recording
- Record song: every bar stores which slot each track played (`song.take`, one row of five per bar). Play song replays it.
- A song strip: tap a bar to **Record from here**; trim the end. Each take or trim is one undo step.
- The take refers to slots, so editing a pattern afterwards changes the song too.
- **Proposal:** cap a take at 256 bars.

### 6. Phone pass
The layout exists but is tight (the wheel is about 75 px in radius). Do this last in prototype 2, once the new controls have claimed their space: Wander, sound tiles, strips and the song strip all need a place on the bench.

## Polish
- **Light:** fire-lit materials on every surface; stronger flame and station reactions; kept notes rising from the bench into their thread.
- **Polish strings:** a `pl` object in the page dictionary (shared strings are done).
- **Audio export:** `MediaRecorder` on a stream from the master bus, recording one playthrough of the song. Needs step 5.
- **Timing calibration:** only if Keep places notes late on Android. Duets has none; Ripples has a Timing panel, so move that into `shared/` and use it in both.
- **Phase mode** (hidden, Arp): a loop one step shorter than the bar, after Reich's *Piano Phase*. The engine takes loop length from the pattern's bars, so it needs a per-track override.
- **Phone load:** the 24-voice cap covers drums, arp and lead only. If phones stutter, count bass and chords too and shorten releases.

## Building it
- Steps 1, 2 and 5 are mostly `engine.js`; 3 is `sound.js`; all of them touch `index.html`. Engine and sound work can run in parallel, page work one step at a time.
- Each step ends with a check on the tablet before the next starts.
- No test tooling in the repo; check logic with throwaway Node scripts and screens with headless Chrome.

## Open questions
1. **Strum and Keep:** is the strum for playing only, or should a kept chord remember that it was strummed? Suggestion: playing only.
2. **Kindle with the Songs sheet:** replace the current song (as now, undoable) or start a new one? Suggestion: a new one unless the current song is empty.
3. **Wander on Chords:** as proposed above, or no knob on that track?
