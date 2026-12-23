# Hum

**Status: seed, for brainstorming.** Nothing is built. Numbers and names are starting guesses. Working title; the id would be `hum`, the save key `calmwell:hum`. Where this doc says what browsers can do, it is from general knowledge and has not been tried on a device here: the first prototype exists to check it.

*Music.* The first instrument is the one you already carry. You hum, sing or whistle into the microphone, and a windswept island answers: the land listens for your pitch, and the island's hollow wooden chimes answer in key. You train the link between the note you hear in your head and the note your voice makes, as you train breath in [Breath](Breath.md). The setting comes from the Mills island in [Shore](Shore.md).

## Why this game

- **No instrument to learn.** Every other music game here is played with fingers on a grid. Hum needs only a voice, so it can teach the thing the rest assume: hearing a pitch and producing it.
- **The ear-to-voice link is a muscle.** Most people can't sing a note they have just heard. It improves with a little daily practice, and nothing makes the practice pleasant. A game with a gentle, patient listener can.
- **It fits Calmwell.** Humming is slow breathing with a sound. It is calming already.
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

## The Mills island, adapted

[Shore](Shore.md)'s Mills: long wedges tilted up from the beach to a cliff over the sea; valleys between them with mist; whitewashed windmills along the crests; a river and a watermill; ochre and olive; long wind-blown clouds at 45° to the sun; hollow-wood chimes in D major; a green aurora at the end. In Hum the island isn't something you walk through. It is the **instrument you play**, in a fixed view across the wedges to the sea, and the wind is your breath.

| Mills element | In Hum |
| --- | --- |
| **The wind** | Your voice. While you make a steady note, wind blows over the island. Silence is calm: the island stays still and waits, with no timer. |
| **Windmill sails** | Turn while you hold the right note, faster the steadier you are. A wobbling voice makes the sails jerk and slow; a steady one makes them run smoothly. Feedback you can see without a number. |
| **Height on the island** | Pitch. Low is the beach and the river, high is the cliff. The ridgeline of a wedge draws a **melody contour**, so the tune to sing is a path along a crest. |
| **Valley mist** | What the detector isn't sure of. Breathy, unclear or off-pitch sound lets mist fill the valleys; a clear, steady note lifts it, and the crests stand in clear air. Mist can hide detail but never blocks play. |
| **Wind-blown clouds at 45°** | The history of your voice. Your pitch trail is drawn as long streaks of cloud across the sky that drift away and thin, so you can see the shape of what you just sang. |
| **Dust carried by the wind** | Small motes that stream along your pitch line. Their drift shows slides and vibrato. |
| **Hollow-wood chimes in D major** | The island's reply. When you land a note, the nearest mill rings it back, in key, a little softer. It doesn't correct you: it joins you. Wrong notes get no chime, but nothing bad. |
| **The watermill and river** | A slow steady pulse under the music, which gives a phrase a pace. It runs on a clock of its own and can be stilled. |
| **The great mill** | The landmark of each island: the last note, the phrase of the island. |
| **Ochre, olive, dusk light** | The calm colour of the day, with the dither as in Shore. The sky moves through Shore's sunset steps as an island's mills wake. |
| **Green aurora** | The finale. When the last mill turns, the sky opens with the island's green aurora, and every mill hums a chord made from what you sang. |

Hum borrows Shore's rule that the wind leads, and turns it around: in Shore the wind sounds the glyphs and you listen; here you are the wind and the island listens.

## What it's about

**You are the wind that wakes a windless island.** The mills have stood still for a long time, and a hum sets them turning. Each mill remembers a note, and a few notes in a row make a phrase it knows. Wake them, and the island plays itself, in your voice's shape.

It's a quiet game about **listening and answering**: the island plays a note, you find it, it answers. There is nothing to defeat and nothing to lose.

## The player's goals

- **Short term:** match a note, and see the sails turn.
- **A phrase:** sing a short melody the island plays, and wake the mill that holds it.
- **An island:** wake every mill along the crest; the aurora is the finale.
- **The long game:** your ear and voice get better, and the tolerances get tighter. A small record shows your range and how steady you are, so the progress is real and yours. It is not a score, and nothing is compared with anyone.

## Mechanics, and which one first

Several cores could carry this. Hum seeds with the first three, which share one tool (the ladder of notes, tolerance and the island's reply) so they can be tried in the same prototype.

1. **Echo (default core).** A mill chimes a note or a short phrase (2 to 4 notes in D major pentatonic). Listen, then hum it back. The land lights along the notes you hit, and the mill turns when the phrase is complete. It teaches matching, then intervals, then short melodies. It's the direct ear-to-voice exercise.
2. **Drone: tune to the hum.** A mill hums a steady note and you find it. Close to it, the mist lifts and the sails start turning, and at the exact note the two sounds lock together and the beating between them goes still. It teaches fine pitch, and it is the first lesson: you learn what "in tune" sounds like. It also gives a reason for the voice to be steady.
3. **Follow the crest.** A mote of dust rides your pitch up and down the ridgeline, and you steer it along a melody drawn on the land, passing under windmill sails that ring as you pass. It is continuous rather than note by note, so it suits slides and a wobbly voice, and teaches pitch contours rather than single pitches.
4. **Free wind** (the toy mode). No task. You sing, the island answers, and the cloud streaks draw your voice. Always open, never needed. The first thing a player sees.
5. **Duet** (later). The island plays a melody and you add a harmony: a third or fifth above or below. It's the end of the ladder: singing against music, not matching it.

The default order puts **Free wind** first (so the player hears the island answer), then **Drone**, then **Echo**, with **Crest** and **Duet** as variety.

## Progression

An island is a short level, as nights are in [Arcane](Arcane.md) and groups in [Neumes](Neumes.md), and each adds one idea. The first sketch:

| Island | Idea | Tasks |
| --- | --- | --- |
| 1 | **Find your voice** | Free wind. Sing your lowest and highest comfortable notes; the island fits itself to them and picks a home note. No test. |
| 2 | **One note** | Drone. Match the home note. Wide tolerance. |
| 3 | **Two notes** | Echo. Home and the note a step above or below. |
| 4 | **Three notes** | Echo. Up, down, back, in a pentatonic scale. |
| 5 | **A leap** | The fifth and the octave, the wide intervals. |
| 6 | **A phrase** | Four-note phrases with a simple rhythm. The watermill gives a pulse. |
| 7 | **Along the crest** | Follow the crest: slides and contours. |
| 8 | **Two voices** | Duet: sing the third above the island. |
| 9+ | **Open islands** | Randomly made phrases of growing length; tolerance tightens as you improve. |

Each island ends in its mills' aurora, as Shore's ends in a sky.

## Guidance

- **Nothing is wrong.** A miss gets no chime, never a buzzer. The island plays the target again, a little slower, a little closer to the key.
- **Wait, don't rush.** There is no clock. Mills wait as long as you like, and the wind drops while you rest.
- **Show, don't number.** Your pitch is a mote on the land, and the target is a mill with a lit ring. How close you are is the sails, the mist and the chime. A detail view with cents (like a tuner) can be in the settings for those who want it.
- **Help comes by itself.** After a few misses the island plays the target alone, then in a lower or higher octave that fits the voice better, then plays it with you.
- **Warm up gently.** Island 1 is always free, and the first sound is the drone, so singing starts as humming along.

## Sound

- The reply is hollow wood chimes in D major, as in Shore's Mills: bamboo-like, soft, round. It is the same voice and the same key.
- Under it: a quiet pad on the home note, and the river as a faint pulse. Nothing loud or sharp: the player's own voice has to stand out in the room.
- The game doesn't play loud sound while listening. It plays the target, then listens: this also avoids the speaker leaking into the microphone. Headphones are recommended for backing sound.
- The player's voice is never played back.

## Look

Calmwell's dither over a fixed view of the island, in Shore's Mills palette: ochre and olive land, whitewashed mills, mist, long clouds. The pitch mote and its trail are drawn sharp over the dither so they read at a glance. The view is a still picture with moving parts (sails, mist, clouds, dust), not a 3D walk. It can come from Shore's Mills code if its terrain is reused, or from a flat painted view.

## Prototype plan

Each step is playable and teaches something.

1. **The pitch lab.** One page, no game. Microphone on, a big note name and a cents needle, clarity and latency shown. The goal is to find out, on real phones (iOS Safari, Android Chrome) and in a real, slightly noisy room:
   - how late it feels;
   - how often it jumps an octave on hummed, sung and whistled notes;
   - whether noise suppression gates a steady hum;
   - whether the game's own sound leaks into the microphone, with echo cancellation on and off;
   - whether it works on a laptop microphone, a wired headset and Bluetooth.
2. **Free wind.** The island with sails, mist, cloud streaks and chimes. It exists to feel good before any task is set.
3. **Drone and Echo** with the tolerance and the home note. Islands 1 to 5.
4. **The rest** of the ladder, Crest and Duet.

## Relation to other games

- **[Shore](Shore.md):** the Mills island is the source of the setting, sound and colour.
- **[Breath](Breath.md):** breath as a practice. A hum is a long, even breath out.
- **[Neumes](Neumes.md)** and **[Arcane](Arcane.md):** ladders of ideas, taught one at a time. Hum teaches hearing and singing where they teach reading and harmony.
- **[Resonance](Resonance.md)** and **[Duets](Duets.md):** other games where you answer or complete music.

## Risks

- **Latency and jitter on phones.** The lab decides this. If it fails, Hum is a laptop game or doesn't happen.
- **The player can't sing a note and feels bad.** The tolerances start wide, the island fits itself to the voice, and a miss is silence, never a judgement. Free wind never asks for anything.
- **Singing in public.** Many people won't sing aloud on a bus. Hum, not sing, is the title for a reason: quiet humming works, and the mic gain adapts. A closed-mouth hum is fine at a whisper.
- **Room noise, a second voice or a TV** will confuse the detector. The clarity gate helps; a calibrating step at the start measures the room.
- **Speaker leaks into the microphone** when the game plays the target. Play, then listen, and recommend headphones.
- **Permission.** Some players will refuse. The game says what it does with the sound, and without the microphone it can still play the island as a toy (touch to blow wind).
- **A lone pitch is thin as a game.** The risk is that Echo is only a tuner exercise. The island has to be worth watching.

## Open questions

- **The core.** Default: Echo, after Drone and Free wind. Alternatives: Follow the crest as the main game (continuous and more toy-like), or a pure toy with no tasks.
- **Fixed key or the player's key.** Default: D major pentatonic as in Mills, with the home note moved to fit the voice. Alternatives: the island is always in D and the voice does what it can; or every key is allowed.
- **Echo cancellation.** Default: off for the lab, on when the game plays sound. To decide by testing.
- **Whistle and instruments.** Default: they work if they work, with no mention. Alternative: a setting for "what do you play", with its own range and tolerance.
- **Walking or a fixed view.** Default: a fixed view, since hands are free for the phone and the voice is the control. Alternative: first-person on the island as in Shore, with the voice as the wind that lets you move.
- **Own the island or share it.** Default: one island at a time, one player. Alternative: two players on one device passing a phrase back and forth.
- **A record of the voice.** Default: range and steadiness, small and private. Alternative: none, or exported recordings (rejected for now: no recording at all keeps the trust).

## Next step ideas (for review)

- **Rhythm from sound:** clap or tap on the table and the watermill follows. It is easier to detect than pitch and doesn't need a clean voice.
- **Islands in other keys and scales:** a minor island with a different chime, or a modal one.
- **Sing a song:** hum a tune and the island plays it back in its chimes, as Loom could capture it.
- **Lead the island:** the island plays a bass line and you make the melody over it.
- **Daily five minutes:** one short island a day as a practice, with the range and steadiness shown over weeks.
- **Instrument mode:** tuning and note reading for a recorder or violin, the same lab with the target notes.
