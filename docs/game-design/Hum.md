# Hum

**Status: prototype**, last in the launcher's Music row. The game is at `hum/`, with routes 1 to 6 and open valleys after them, by microphone or by hand. The [pitch lab](#the-pitch-lab) stays on a hidden route, `hum/lab`. Save keys: `calmwell:hum` for the game, `calmwell:hum-lab` for the lab. Numbers are starting guesses, to tune by playing. Where this doc says what browsers can do, it is from general knowledge: voice, latency and speaker leaks are still to be tried on real phones.

*Music.* The first instrument is the one you already carry. You hum into the microphone and a balloon drifts over a misty valley of windmills. A long, steady note is what wakes them: the steadier the voice, the faster the propellers and the sails turn, and the pitch of the note sets how high the balloon flies. The setting comes from the Mills island in [Shore](Shore.md).

## Why this game

- **No instrument to learn.** Every other music game here is played with fingers on a grid. Hum needs only a voice.
- **A long steady note is the whole skill.** It is what voice teachers start with: one even breath, one even sound. It needs no note to hit and no rhythm to keep, and it is calming in itself, as slow breathing is in [Breath](Breath.md).
- **The voice slowly gets better.** A steadier hold, a longer breath and a wider comfortable range come with a little daily practice, and nothing makes that practice pleasant. A game with a gentle, patient listener can.
- **It is not "sing the high note".** Height comes from the player's own range, the balloon is heavy and slow, and the goal is how even the sound is, not how high it reaches.
- **The risk is technical, so test it first.** If pitch tracking is late or jittery on a phone, nothing else matters. The prototype plan starts there.

## What browsers can do

### Capture

- `getUserMedia` gives the microphone as an audio stream. It needs HTTPS (GitHub Pages is), a tap to start, and the player's permission. iOS Safari may ask again each visit, and more often in a home-screen app. The game says plainly that sound is analysed on the device and never recorded or sent anywhere.
- Ask for `echoCancellation`, `noiseSuppression` and `autoGainControl` **off**. Browsers vary in whether they obey; iOS Safari obeys only some. Noise suppression is the dangerous one: a steady hum looks like noise to it and can be gated away. Echo cancellation is the opposite case: it helps when the game plays sound from the speaker. See Open questions.
- An `AudioWorklet` reads the stream in small blocks off the main thread. Time-domain analysis on a window of 1024 to 2048 samples (about 20 to 45 ms) costs very little on a phone.

### Detection

Single-note (monophonic) pitch detection is a solved problem for this use:

| Method | Notes |
| --- | --- |
| **Autocorrelation, YIN, McLeod (MPM)** | Time-domain, a few lines of JS, run every 10 to 20 ms. They give a pitch and a **clarity** (how periodic the sound is). MPM is the usual pick for live tuners, and small libraries (Pitchy) implement it. Accuracy on a clean sustained note is a few cents. |
| **FFT peak picking** | Too coarse at low pitches and fooled by strong overtones. Not used for the pitch itself. |
| **Neural (CREPE, SPICE)** | More robust on noisy or breathy sound, but heavy for a phone and with its own latency. A fallback to try only if MPM fails in real rooms. |
| **Polyphonic (Basic Pitch, chord recognition)** | Heavy and unreliable in real time in a browser. Out of scope: Hum is one voice, one note at a time. |

What the numbers allow:
- **Range:** a 2048 window at 48 kHz finds pitches down to about 50 Hz and up to around 2 kHz. Voices (80 to 1100 Hz) and whistles are well inside it.
- **Latency:** the window plus the audio system's input delay is roughly 40 to 80 ms on a good phone, and Android varies a lot. Bluetooth headsets add 150 to 300 ms and often drop the microphone to a narrow band: the game asks for the phone's own microphone or a wired headset. Everything the player sees under 100 ms feels immediate. **The player's voice is never played back to them**, since delayed monitoring makes singing hard. It is drawn, not sounded.
- **Pitch is not rhythm.** The latency makes tight timing unfair, so the game asks "which note", not "exactly when".

### Voice and instruments: not equal

The detector doesn't care what makes the sound; it cares how steady, simple and single it is. By that measure:

| Source | Detection | What goes wrong |
| --- | --- | --- |
| **Whistle** | Excellent | Almost a pure sine; very clean. Many people can't whistle on pitch, so it is a bonus, not the default. |
| **Hum (mouth closed)** | Very good | Mostly low harmonics and a strong fundamental. Easy to detect and gentle to produce, which is why it is the title. |
| **Sung vowel** | Good | Strong second harmonic on open vowels ("ah") can cause **octave jumps**. Vibrato and slides are real movement, not errors. Consonants and breath have no pitch and must be gated by clarity. |
| **Flute, recorder, ocarina, violin, cello, brass, reed** | Very good | The same needs as the voice. Lower instruments give octave errors on the low notes. |
| **Kalimba, glockenspiel** | Good | A bright attack, then a clean decay: read after the first 50 ms. |
| **Guitar and piano, single notes** | Fair | The attack is noisy and the string is slightly out of tune with its own overtones, so the pitch is wrong at first, and low strings give octave errors. Fine for a held note, weak for fast playing. |
| **Chords, several singers, a band** | Not supported | No single pitch exists. |
| **Drums and clapping** | None | No pitch. (Rhythm from them is a different, easier feature, for later.) |

So the answer is: **close to equal for one steady note, but not for the fast and the plucked.** Sustained single-voice sources work well. The voice is not the easiest source to read, but it is the one the player always has, and its flaws are manageable:

- Gate on clarity (start around 0.85) so breath and consonants are ignored.
- Take the median of the last 3 to 5 readings, and hold the last note for about 100 ms when the sound drops out.
- Treat a jump of exactly an octave in one frame as an error unless it holds for several frames.
- **The singer is the weak link, not the detector.** An untrained voice wanders by 30 to 50 cents. Matching must be forgiving (starting at about ±50 cents, a quarter-tone either way) and tighten with practice.

Instruments are a bonus. The game is designed and tuned for the voice; a recorder or violin player gets it for free.

### Voices differ

A child, a baritone and a soprano don't share a range, and most players have no absolute pitch. So the game never asks for a fixed note. It asks for **a note in your range**, as a place on a ladder: the player sings their lowest and highest comfortable note once, and tasks are set relative to a home note chosen from it (see Progression). An octave up or down always counts as the same note.

## The setting

[Shore](Shore.md)'s Mills: long wedges tilted up from the beach to a cliff over the sea; valleys between them with mist; whitewashed windmills along the crests; a river and a watermill; ochre and olive; long wind-blown clouds at 45° to the sun; hollow-wood chimes in D major; a green aurora at the end. In Hum you fly over it in a **balloon with brass propellers** (steampunk, but muted: brass and canvas in the Mills palette, nothing shiny), along one fixed route down the valley. The camera floats slowly behind the balloon and drifts between angles: low behind it, high above, a little to the side.

| Mills element | In Hum |
| --- | --- |
| **The balloon** | Your voice made visible. It drifts forward slowly, always. Its height follows the pitch of your voice, heavily and slowly. |
| **Ship propellers** | Large and slow. They turn with the steadiness of the voice: smooth and even on a steady note, stuttering on a wobble, idle in silence. |
| **Windmill sails** | A mill wakes while you hold a steady note near its height. Its sails start turning and, once awake, keep turning. |
| **Height** | Pitch, relative to your own range: your comfortable low is the valley floor and your comfortable high is above the crests. |
| **Valley mist** | What the detector isn't sure of. Breathy, unclear or wobbling sound lets mist fill the valley; a clear, steady note lifts it. Mist hides detail but never blocks the way. |
| **Wind-blown clouds at 45°** | The history of your voice. Your pitch trail is drawn as long streaks of cloud behind the balloon that thin and drift away, so you can see the shape of what you just sang. |
| **Dust carried by the wind** | Small motes along the balloon's path. Their drift shows slides and vibrato. |
| **Hollow-wood chimes in D major** | The mills' reply. A waking mill rings the note of its own height, in key, a little softer than you. It doesn't correct you: it joins you. |
| **The watermill and river** | A slow steady pulse under the music, running on a clock of its own. |
| **The great mill** | The last mill of a route: its note is the phrase of the route. |
| **Ochre, olive, dusk light** | The calm colour of the day, with the dither as in Shore. The sky moves through Shore's sunset steps as mills wake. |
| **Green aurora** | The finale. When the last mill turns, the sky opens with the Mills' green aurora, and every mill hums a chord made from the notes you held. |

Hum borrows Shore's rule that the wind leads, and turns it around: in Shore the wind sounds the glyphs and you listen; here you are the wind that carries the balloon, and the land answers.

## What it's about

**You are the wind that wakes a windless valley.** The mills have stood still for a long time, and a long, steady hum sets them turning. Each mill sits at its own height and holds its own note. Fly past at the right height, hold a note, and it wakes and chimes. Wake them all, and the valley plays itself, in the shape of your voice.

It's a quiet game about **holding still**: one even sound, one even breath. There is nothing to defeat and nothing to lose.

## Controls

- **Drift.** The balloon moves forward along the route slowly and always, even in silence. A steady voice lifts the speed a little; it never has to rush. The route is fixed, so every player sees the same valley.
- **Voice.**
  - *Sound or silence:* silence lets the balloon drift on at its height, with the propellers idle. Breathing costs nothing.
  - *Steadiness:* a steady sound turns the propellers smoothly and speeds the balloon; a wobbling one slows them.
  - *Pitch:* a higher note lifts the balloon and a lower one lowers it. The note is read against the player's range (see Voices differ) and the balloon follows it with inertia, so a slide is a gentle climb and a wobble barely moves it. Two streaks at the balloon's sides show the voice's own height at once, before the balloon gets there. Octave errors are held back by the tracker, so a jump of exactly an octave doesn't throw the balloon.
- **Stick.** A virtual stick (a thumb pad on a phone, the arrow keys or WASD on a laptop) moves the balloon left and right across the valley, so it can line up with a mill. Touch is only for this and for the menu; the voice carries everything else.
- **Camera.** It floats slowly behind the balloon and changes angle from time to time, for the look of the flight. It doesn't need the player.
- **Without a microphone,** the player can still fly every route by hand: holding a touch (or Space) is a steady note, dragging up and down (or the up and down keys) sets its pitch, sideways steers, and the game hums the note.

## Waking a mill

A mill stands at a height, to one side of the route or on it. To wake it:

1. **Line up.** Steer so the balloon is near the mill, and let the voice carry the balloon to about the mill's height. Two brackets beside the balloon mark the height the next mill asks for, and an arrow says when it has to come closer sideways. The band is wide at first and narrows a little in later routes. A mill sits exactly at the height of the note it rings.
2. **Hold.** Keep a steady note while the balloon is near; it slows a little there. A ring around the mill fills while the voice is steady. Short slips pause the ring; they don't empty it.
3. **Wake.** When the ring is full, the sails turn, the mill rings its note and the mist lifts around it.

A mill that is passed asleep is not a miss: it waits. The route is a loop and comes round again (see Open questions).

The **steadiness** is what counts, not the exact note. It is how far the last 0.8 s of pitch strays from a straight line, so natural vibrato and a slow, even slide count as steady and a wobble doesn't: a hold anywhere in the mill's height band works, and a held note that wanders slowly through the band still fills the ring more slowly. The player is never told a number.

## The player's goals

- **Short term:** hold a note and see the propellers and the sails turn evenly.
- **A mill:** fly to its height and hold until it wakes and chimes.
- **A route:** wake every mill along the valley. The aurora is the finale.
- **The long game:** your breath gets longer, your hold steadier and your comfortable range wider, and the bands tighten. A small record shows your range, your longest even breath and how steady you are, so the progress is real and yours. It is not a score, and nothing is compared with anyone.

## Progression

A route is a short level, as nights are in [Arcane](Arcane.md) and groups in [Neumes](Neumes.md), and each adds one idea. The first sketch:

| Route | Idea | Tasks |
| --- | --- | --- |
| 1 | **Find your voice** | Free flight with no mills to wake. Hum your lowest and highest comfortable notes; the valley fits itself to them and picks a home note. No test. |
| 2 | **One height** | A few mills at one height, the home note's. Wide bands, short holds (2.5 s). |
| 3 | **Two heights** | Mills at the home note and a step above or below. |
| 4 | **Steps** | Mills climbing a ladder of heights, so the balloon is lifted by a slow rise in pitch and set down by a slow fall. |
| 5 | **Long holds** | Mills that need a longer hold (7 s). The ring waits through a breath. |
| 6 | **A slide** | Mills along a ridge, so a slow, even slide in pitch carries the balloon up the crest and wakes each in passing. |
| 7+ | **Open valleys** | Routes made from their number, with a growing number of mills and slowly narrowing bands. |

Each route ends in the aurora, as Shore's ends in a sky, with the choice to go on to the next or keep flying. Every route can be picked on the intro. Before the first flight the game measures the quiet room, then catches a low and a high note; the range is kept, and can be found again under Voice.

## Guidance

- **Nothing is wrong.** A miss is a mill that stays asleep, never a buzzer. The balloon never crashes: if it is too low for a ridge, it rises over it by itself or the mist rolls in and it drifts through.
- **Wait, don't rush.** There is no clock and no fail state. The drift is slow, the player can rest, and the wind drops while they do.
- **Show, don't number.** Your pitch is the balloon's height and the cloud trail, the target is a mill with a lit ring, and how steady you are is the propellers, the mist and the chime. A detail view with cents (like a tuner) can be in the settings for those who want it.
- **Help comes by itself.** A mill passed asleep once rings its own note on the next approach; after two passes its band widens; after three the balloon is drawn gently toward its height.
- **Warm up gently.** Route 1 is always free, and the first sound is a soft pad on the home note, so the voice begins as a hum along with it.

## Sound

- The reply is hollow wood chimes in D major, as in Shore's Mills: bamboo-like, soft, round. It is the same voice and the same key.
- Under it: a quiet pad on the home note, the river as a faint pulse and the very quiet turning of the propellers. Nothing loud or sharp: the player's own voice has to stand out in the room.
- While the player rests, the woken mills ring on softly, one after another; they stop when the voice starts.
- The game plays little sound while listening, and nothing that follows the voice closely. A sound that starts just after a chime and matches its note is taken for the speaker and ignored for a moment, so the speaker can't answer for the player. Echo cancellation is on unless the player says they wear headphones (under Voice). Headphones are recommended for the backing sound.
- The player's voice is never played back.

## Look

Calmwell's dither over a flying view of the valley, in Shore's Mills palette: ochre and olive land, whitewashed mills, mist, long clouds, and a balloon of canvas and muted brass with big, slow propellers. The pitch trail is drawn sharp over the dither so it reads at a glance. The valley is its own simple 3D model in Shore's Mills colours; the voice's streaks, the height brackets and the mills' rings are drawn sharp over it. The camera moves slowly and never fast enough to tire the eyes.

## Prototype plan

Each step is playable and teaches something. Steps 1, 3 and 4 are built, with route 6 and simple open valleys. What to find out now: whether pitch-to-height feels good, how heavy the balloon should be, and whether steering and holding go together.

1. **The pitch lab** (built, see below). One page, no game. Microphone on, a big note name and a cents needle, clarity and latency shown. The goal is to find out, on real phones (iOS Safari, Android Chrome) and in a real, slightly noisy room:
   - how late it feels;
   - how often it jumps an octave on hummed, sung and whistled notes;
   - whether noise suppression gates a steady hum;
   - whether the game's own sound leaks into the microphone, with echo cancellation on and off;
   - whether it works on a laptop microphone, a wired headset and Bluetooth.
2. **Hold, in the lab.** A free-note mode with no target: hold any note and see the steadiness as a line, the drift in cents and how long it lasted. Decides how steadiness should be measured, and how vibrato should count.
3. **Fly.** The balloon over a plain scrolling valley, with height from pitch, forward drift, the stick, and mills that wake. It exists to find out whether pitch-to-height feels good and how heavy the balloon should be, before any route is built.
4. **Routes 1 to 5,** with the home note and the bands.
5. **The rest** of the ladder, and the look.

## The pitch lab

A developer's page to answer step 1 of the plan, in English only, on its own hidden route (`hum/lab`). It shares its engine with the game (`src/hum/engine/`: detection, tracking, live input, tests, no page code) and has two views over it.

**Lab.** Every stage of the signal, drawn as it happens:

- **Pitch history** over the last 6 s on a note grid: raw detections (bright when they pass the gate, faint when gated out), the median, the smoothed pitch, the matched note with its tolerance band, octave jumps held back, the level with its gate, and each phrase's onset with the time to its locked note. Each series can be hidden.
- **Detector window:** the last window's waveform with the found period marked, and the detector's curve by lag with its threshold and the half and double lags where octave errors land.
- **Now:** note and cents, raw and smoothed Hz, steadiness (σ over 300 ms), level and clarity against their gates.
- **Timing:** what each stage adds (window, hop, median, smoothing, lock), processing and delivery time, what the browser reports for its own latency, measured onset-to-lock, and the loopback round trip.
- **Settings** for every stage: detector (MPM or YIN), window, hop, pitch range, clarity and level gates, median, octave guard, hold, smoothing (none, average, One Euro), tolerance, hysteresis and lock time. Input: microphone with echo cancellation, noise suppression and auto gain asked on or off (the page shows what the browser actually applied), device, the context's latency hint, or a synthetic **test tone** (sine, whistle, hum, a sung "ah" with a strong second harmonic, a weak fundamental; vibrato, room noise, pulsing on and off).
- **Tests:** *Measure room* sets the noise floor. *Loopback* beeps from the speaker and times when the microphone hears it: the round trip, and whether the game's sound leaks in. *Bench* runs the engine on synthetic voices with the current settings, with no devices involved: error in cents, octave errors before and after the tracker, CPU per frame, and the delay to a note after an onset and after jumps of 2, 5 and 12 semitones. *Copy report* puts settings, device, timing and results on the clipboard as JSON, to compare devices.

**Toy.** A row of the notes of a key and scale (D major pentatonic by default) within the player's range, with a mote that rides the pitch along it and a faint tick for the raw pitch. *Find my range* measures the room, then catches a held lowest and highest note; − and + adjust either end. The key's root nearest the middle is marked as home.

- **Scale:** the note being sung lights by how close it is and glows when locked; notes keep a fading trace of being hit. Note, cents, steadiness and how long it has been in tune are shown. Tapping a note plays it.
- **Target:** one note is asked for (tap a note, or Next for a random one). A cents gauge with the tolerance band, a hold bar (hold in tolerance for 0.6 s by default; short slips don't restart it), and plain hints (higher, lower, an octave low). Play sounds the target; by default the engine ignores the microphone while it plays, so the speaker can't answer for the player (*Listen while the tone plays* turns that off, to see the leak). Drone holds the target under the voice. Any octave counts by default. Each hit records how long it took to find (from the target, and from the first sound), the mean offset and the steadiness, with averages.

First numbers from the bench (engine only, defaults: MPM, 2048-sample window, 5-frame median, One Euro smoothing, ±50¢, lock after 80 ms): on clean synthetic voices under 1¢ median error and no octave errors, a few cents at 20 dB SNR; about 0.15 ms of CPU a frame on a laptop. A note is matched about 20 ms after an onset and 45 to 60 ms after a step, an octave leap about 115 ms (the octave guard), and the lock adds its 80 ms. Device input latency comes on top of all of this: the device tests decide the rest.

## Relation to other games

- **[Shore](Shore.md):** the Mills island is the source of the setting, sound and colour.
- **[Soar](Soar.md):** also a flight, but an arcade one about speed and momentum. Hum's flight is slow, fixed in its route and steered by the voice, so the two don't overlap.
- **[Breath](Breath.md):** breath as a practice. A hum is a long, even breath out.
- **[Neumes](Neumes.md)** and **[Arcane](Arcane.md):** ladders of ideas, taught one at a time. Hum teaches hearing and holding a sound where they teach reading and harmony.
- **[Resonance](Resonance.md)** and **[Duets](Duets.md):** other games where you answer or complete music.

## Risks

- **Latency and jitter on phones.** The lab decides this. The balloon's height lags the voice by design, which hides some of it, but if tracking fails, Hum is a laptop game or doesn't happen.
- **It turns into "sing high".** Pitch-to-height is close to the control schemes many voice toys use. The balloon's weight, the player's own range and steadiness as the reward keep it away from that, but playtesting has to confirm it.
- **Two things at once.** Holding a steady note while also steering with a thumb is harder than either. Slow drift, wide bands and no clock keep it forgiving, and the stick can be turned off for a route with mills in a line.
- **The player can't hold a note and feels bad.** Bands start wide, the valley fits itself to the voice, and a miss is a mill that waits, never a judgement. Route 1 never asks for anything.
- **Moving scenery on a phone.** A scrolling dithered valley is heavier than a still view, and moving camera angles add to it. Measure first on a mid-range phone.
- **Singing in public.** Many people won't sing aloud on a bus. Hum, not sing, is the title for a reason: quiet humming works, and the mic gain adapts. A closed-mouth hum is fine at a whisper.
- **Room noise, a second voice or a TV** will confuse the detector. The clarity gate helps; a calibrating step at the start measures the room.
- **Speaker leaks into the microphone** when the game plays a chime. Short chimes, listening paused while they ring, and headphones recommended for the backing sound.
- **Permission.** Some players will refuse. The game says what it does with the sound, and without the microphone it can still be flown as a toy.
- **A held note is thin as a game.** The risk is that holding is only a breathing exercise. The valley has to be worth flying over, and the mills' replies have to feel like a reward.

## Open questions

- **How height follows the voice.** Default: height is the pitch against the player's own range, so the same note is always the same height. Alternatives: height follows the change in pitch from where the player started; or the player sets a height with the stick and the voice only lifts it a little.
- **Direction of pitch.** Default: higher pitch, higher balloon. Alternatives: a mapping chosen in the settings, or a mapping learned from the first route. To decide by playtesting.
- **The route and what is passed.** Default: one fixed route that comes round again, so a mill passed asleep can be reached on the next lap. Alternatives: the balloon turns back on request; the route ends and a mill passed asleep is only woken on a later flight; the player can hover and wait for as long as they like.
- **Drift.** Default: slow drift always, with a steady voice lifting the speed a little. Alternatives: the balloon moves only while there is sound; or sound sets the speed and silence stops it.
- **The stick.** Default: a thumb pad for left and right only, with the camera not under the player's control. Alternatives: no stick at all, with the route carrying the balloon to each mill; or a stick that also controls the camera.
- **Camera.** Default: it drifts slowly between a few angles on its own. Alternatives: one fixed chase angle; or a choice in the settings.
- **A mill's note.** Default: each mill rings the note of its own height, in D major. Alternatives: the mill rings the note the player held; or each has a note of its own, unrelated to height.
- **Fixed key or the player's key.** Default: D major pentatonic as in Mills, with the home note moved to fit the voice. Alternatives: the valley is always in D and the voice does what it can; or every key is allowed.
- **Echo cancellation.** Default: off for the lab; in the game on, or off with headphones, as the player says. To decide by testing: it may eat a long held hum.
- **Whistle and instruments.** Default: they work if they work, with no mention. Alternative: a setting for "what do you play", with its own range and tolerance.
- **Own the valley or share it.** Default: one valley at a time, one player. Alternative: two players on one device passing a flight back and forth.
- **A record of the voice.** Default: range, longest breath and steadiness, small and private. Alternative: none, or exported recordings (rejected for now: no recording at all keeps the trust).

## Next step ideas (for review)

For the pitch lab:

- **Hold:** a free-note mode with no target (see the prototype plan).
- **Glide:** pitch as a continuous slider, no notes: steer a mote along a drawn line. Shows whether continuous control feels better than snapping to notes, and what smoothing it wants.
- **Adaptive tolerance:** set the band from the player's own steadiness in recent holds, and see whether it feels fair.
- **A second axis:** loudness (or the brightness of the vowel) beside pitch, as the strength of the wind. A controller with two dimensions from one voice.
- **Detection in the audio thread:** move the analysis into the AudioWorklet and compare delivery delay and smoothness on a phone.
- **A shorter window for higher voices:** size the window to the current pitch, to cut the delay on high notes.
- **Source presets:** hum, sing, whistle and instrument settings (range, clarity gate, octave guard), or picked by what the engine hears.

For the game:

- **Rest the voice:** after a long session the valley goes quiet and suggests a break, and the balloon settles down.
- **The watermill:** seen on the river; for now it is only heard, as the slow pulse.
- **A fuller record:** steadiness and range over time; for now only the longest hold is kept, and the range is shown under Voice.
- **Drone company:** a soft second drone on a fifth or a third; when the voice lands near it, the beating goes still and the mill rings. A reason to change pitch that needs no target.
- **Swell:** each hold shaped as a soft start, a fuller middle and a fade, with the wind following the loudness, as in a swelling note held by a trained singer.
- **A session shape:** a warm-up (hum and slide), the route, and a cool-down (a long, falling sigh while the balloon settles), as a voice teacher's session has.
- **Rising pattern:** a route that repeats one shape a step higher each time, until the voice reaches its comfortable edge.
- **Shape answering:** a mill shows a short contour (a rise, a hold, a fall) and the player answers with the same shape from wherever their voice sits. Relative, so no key is wrong. Links to [Neumes](Neumes.md).
- **Vowel ladder:** hold one note and change the vowel from "oo" to "ee"; the brightness of the voice lights the sails. Needs a spectral read of the voice.
- **Breath rest:** between mills the balloon waits for an inhale, with the tide coming in and out, so a route is a series of breaths.
- **A song that accumulates:** each day's best hold is kept as one mill's note, and over weeks the valley holds a long tune made of the player's own voice.
- **Valleys in other keys and scales:** a minor valley with a different chime, or a modal one.
- **Sing a song:** hum a tune and the valley plays it back in its chimes, as Loom could capture it.
- **Daily five minutes:** one short route a day as a practice, with the range and steadiness shown over weeks.
- **Instrument mode:** tuning and note reading for a recorder or violin, the same lab with the target notes.
- **Rhythm from sound:** clap or tap on the table and the watermill follows. It is easier to detect than pitch and doesn't need a clean voice.
