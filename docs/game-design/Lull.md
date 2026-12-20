# Lull

**Status: design only, not built.** Working titles: Lull, Tarn, Nestle. Id `lull`.

**Kind: Experience.** *A small creature with big feelings lives in a small world that keeps going while you are away. Visit, sit with it, leave.*

A very slow game. The world runs on the real clock: hours pass for it while the page is closed, and when you return you find what happened. Nothing is asked of you. Looking at it for a minute is a visit, and a visit's progress is as small as watching paint dry, which is the point.

## Pillars

- **Slow, by design.** A visit is a minute or two. The world changes over days.
- **Absence is never punished.** Nothing dies, shrinks or is lost. A long absence means a longer story to come back to.
- **Feelings come and go.** The creature is full of strong, short emotions. You can't fix or switch them off, only keep it company until they pass.
- **No stats, streaks, badges or reminders.** No notification asks you back.
- **Quiet to watch.** It's good as a still scene on a tablet on a shelf.

## What it is

A small dithered diorama at dusk: a patch of ground with a pond, a few plants, a hollow where the creature sleeps. The creature (a small animal-like thing; see Open questions) wanders, sleeps, plays and sulks. Its mood shows in colour, posture, movement and a short voice, and it feels things very strongly: a gust of delight, a long sulk about nothing, a fright at a falling leaf.

## Time

- **One saved record:** a seed, when it began, when you last left, and the world's state at that moment. The world is **a function of the saved state and the time elapsed**, using a seeded random generator, so the same absence always gives the same story.
- **Catch-up:** on arrival, the world is advanced in coarse ticks (say 10 minutes each) up to a cap (say 3 days), in a few milliseconds. Past the cap, further time changes nothing.
- **Time-lapse:** on return, the screen can play what happened as a few seconds of fast-forward: light moving, the creature crossing the scene, a plant growing, before it settles. It makes the absence visible without text.
- **Real clock inside the scene:** the sky's phase and the creature's habits (sleeps in the small hours, active toward dusk) follow the device's local time.
- **Calm sentences:** at most one line on arrival that says what changed ("It slept most of the day."), only if something worth saying happened.

## The creature's feelings

- A mood is a point on two axes (pleasant to unpleasant, calm to excited), drawn as one of eight named feelings, each with its own colour, shape of movement and voice: for instance joy, trust, fear, surprise, sadness, disgust, anger, anticipation. (After Plutchik's wheel; names kept plain.)
- Feelings arrive from the world: weather, a noise, a plant opening, being alone, being sat with. Each rises, peaks and fades by itself within a few minutes, faster if it isn't fed by what the creature does next.
- Intensity is visible: a faint feeling is a tint, a strong one a whole-body colour and a loud sound.
- **It never reaches a bad end.** The worst is a long, sad evening that passes.

## What you can do

All of these are optional, and no one is better than another.

| Action | Gesture | What it does |
| --- | --- | --- |
| **Be near** | Hold a finger down anywhere beside it | It stays close; a strong feeling lasts less long when it isn't alone |
| **Name it** | Tap the wheel of eight feelings that appears at the bottom when it feels something | The wheel's colour pulses in time with the creature. Naming the feeling right lowers its peak a little |
| **Breathe with it** | A slow paced circle appears if you tap the bar button; breath in and out with it for a minute | Its movement slows into the same pace and the feeling settles. A short practice, borrowed from [Breath](Breath.md) |
| **Offer** | Drag one of a few things from the edge (a leaf, a stone, a shell) | It sniffs, uses or ignores it; some please it more at certain moods |
| **Look** | Nothing | Time runs |

Naming follows what is known about affect labelling: noticing a feeling and saying it takes some of its heat. The game never says so.

## The world's slow progress

- Every day you visit, the diorama gains one very small thing: a pebble path, moss, a flower, a lantern. Gains are saved and never removed.
- The creature's trust grows over many visits: it approaches sooner, naps near you, brings small things.
- Without visits, the world still runs on its own (weather, the creature's moods, plants) but doesn't gain things.

## Look

- A small low-res 3D diorama in the warm Calmwell dither, medium pixel size, at dusk with a long dim sky. A sharp ring overlay shows the wheel and the breathing circle.
- Mood is read first from colour and movement, with the palette kept inside the family (ember, glow, cream, rose, plum, olive).

## Sound

- A bed of wind, water and crickets that follows the real hour. A short voice for each feeling, in the key, from the creature itself.
- Feelings are played as chords when strong, never as alerts.

## Devices

Tablet first, and nice on a phone. Visits are short, so the intro is just a Begin and the world itself. Pause and silence when the page is hidden, as elsewhere. Nothing needs the network.

## Saves

The first Calmwell game that keeps a world: a small record under `calmwell:lull` (seed, start time, last visit, a few numbers per thing in the world). Reset progress starts a new creature. It differs from the rule in the design system to save little, so the design system notes it when this is built.

## Open questions

- **What is the creature?** An animal-like creature (friendliest, easiest to read), a wisp of light (abstract, fits Calmwell's marks), or a young plant. A fourth way is a child-like figure to tend your own inner child; it's the most direct but also the most loaded, and wording would have to be careful. Chosen for now: animal-like.
- **How is it taught?** The game could stay silent about its purpose, or sometimes show a one-line note on what a feeling does. Chosen: silent.
- **Tick length and the cap.** Ten minutes and three days are guesses. A longer cap makes returns after a holiday richer and a long absence a bigger catch-up.
- **Does the world follow the real calendar?** Seasons by month would make a year feel meaningful, but can clash with the always-dusk palette.
- **One creature or a few?** A second creature arrives after some weeks. Complicates the feelings.
- **The practice link.** Breathing with it is optional here. It could also be a short arrival ritual, with the first visit of the day starting with it.
- **Multiple devices.** There's no account; the world lives in one browser. Fine for a hobby project, but worth saying on the Reset screen.

## Next step ideas (for review)

- **Visitors:** other small creatures pass through the world on some days and the creature reacts to them.
- **Seasons:** the diorama's plants and sky change by month.
- **Gifts:** things you carry from other games (a lantern from Shoal, an ember from Hearth) appear in the diorama.
- **Memory:** a quiet shelf of small keepsakes marking the days it felt a lot.
