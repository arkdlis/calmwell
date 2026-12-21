# Lull

**Status: prototype, built** (`src/lull/`). This doc describes the first prototype, kept small on purpose. In the game it is called Lull (Polish: Ukojek). Working titles: Lull, Tarn, Nestle. Id `lull`.

**Kind: Experience.** *A small creature with big feelings lives in the dark and goes on feeling while you're away. Visit, keep it company, leave.*

A minimal, very slow tamagotchi about feelings instead of needs. There is no hunger, no cleaning and nothing to keep alive. The creature has moods that arrive, peak and pass, and you can sit with it, name what it's feeling, and watch it settle. The world runs on the real clock, so each visit finds it somewhere new.

## Pillars

- **Feelings, not needs.** Nothing can go wrong with the creature's body. The only thing that happens to it is how it feels.
- **You can't fix it, only be there.** A feeling passes by itself. Company and naming make it pass a little easier.
- **Absence is never punished.** Nothing dies, shrinks or is lost.
- **No stats, streaks or reminders.** No number, no notification.
- **Quiet to look at.** Good as a dim screen left on a shelf.

## The scene

A still, empty room in the spirit of Hearth's Arch place: a dark mist hanging in the back, a mirror-dark floor of water, the creature floating above it and its reflection below.

- **Mist:** the slow fog of the Calmwell look, in a back layer.
- **Water:** a flat mirror. The creature, its light and the occasional ripple appear in it, as in Arch's floor.
- **Light:** the creature is the only light. Its colour tints the mist and the water, so the room itself shows the mood.
- Dithered scene on the shared grid, sharp overlays for the face and the feelings dots.

## The creature

One creature, a small light with a face, easy to draw and animate. For the first prototype: a soft glowing orb with two stub wings (after the Lums of Rayman), eyes and a mouth. The body is a dithered glow; the face and wings are sharp, small marks.

It's defined by a few numbers (body size, softness, wing size, eye spacing, mouth shape), so another body (a furry ball, an abstract shape) can replace it later without touching the behaviour. Variants and switching are in Open questions.

Parts that move: it bobs on its own, squashes and stretches, the wings flutter at a speed that follows the mood, the eyes blink and look toward a finger, the mouth changes. That's all the animation needed.

## Feelings

Five, enough to tell apart at a glance and to give different behaviour. Each has a colour from the palette, a face and a voice.

| Feeling | Colour | Face | Behaviour | Voice |
| --- | --- | --- | --- | --- |
| **Glad** | glow | wide eyes, smile | darts and loops, wings quick, bright | quick rising notes |
| **Calm** | cream | half-closed eyes, soft line | floats near the middle, steady | one long soft note |
| **Sad** | plum | droopy eyes, small frown | sinks low toward the water, dims, slow | slow falling pair |
| **Scared** | rose | very wide eyes, round mouth | shrinks, darts away from the cause, flickers | high short trill |
| **Cross** | ember | narrow eyes, flat mouth | puffs up, jitters, turns away from a finger | low hum |

Asleep is not a feeling: eyes closed, dim, slow bobbing, a slow breath of light.

### How feelings arrive

The creature has one feeling at a time and an intensity from faint to strong.

- **Things happen in the room**, every few minutes at random: a ripple on the water from nowhere (startles), a far soft rumble (scares), a drifting spark (delights), a long quiet (loneliness, which saddens), a small thing going wrong (irritates). Each is visible or audible, so the player can see why.
- **Each creature is a little different**: a seed gives it a mix of sensitivities, so one is jumpy and another sulks.
- **Feelings pass by themselves.** Intensity falls over a few minutes. Then it's calm, or asleep when it's late.
- **Strong feelings win.** A weak feeling is overruled by a stronger event; a feeling doesn't stack.

## What you can do

Two things, both optional.

| Action | Gesture | What it does |
| --- | --- | --- |
| **Be near** | Touch and hold anywhere in the room | Its light turns toward your finger and it drifts closer. Sad and scared fall faster with company. Glad and calm are unchanged. A cross creature turns away until it has passed |
| **Name it** | A row of five small coloured dots at the bottom (each with a label); tap the one that matches | If it matches, the feeling eases a little and a soft chord rings. If it doesn't, nothing bad happens and it looks at you |

The dots are the legend of the game. The right answer is always readable from the creature's colour and face, so naming is noticing, not guessing. The game never explains why this helps.

## The first visit

Silent. A dark room, a dim sleeping orb on the water. Touching it wakes it: it looks up, finds your finger and follows it, and then the room goes on. The dots appear when it first feels something. No text.

## Why you come back

The reason has to be soft: no streak or reward. Three things pull, to be tested in the prototype.

1. **Curiosity: how is it now?** The mood changed while you were away. A thin strip along the bottom edge shows its feelings hour by hour over the last day, as colours: you see at a glance that it had a sad afternoon, a scared moment, then slept. The strip is the journal.
2. **It knows you.** It has a bond that grows by a small step on each different day you visit (and never falls). The bond makes it greet you from farther away, come closer and settle faster, and its glow is slightly fuller. The change over weeks is the slow progress.
3. **It's pleasant to be in.** The place, the sound and the face.

## Time

- **Saved:** the seed, when it was born, the last visit, its current feeling and intensity, the bond, the visited days and the last day's feelings.
- **Catch-up on arrival:** the elapsed time is run in coarse ticks (about 10 minutes) with the same event chances, up to a cap (24 hours; the strip shows exactly the last day). The mood is then where the chain ended. This is a few milliseconds of arithmetic, with a seeded generator so the same absence always gives the same day.
- **Sleep follows the local hour**, roughly 23:00 to 07:00, and the creature wakes when you touch it, sleepily, and goes back.
- **No calendar**: no seasons, no dates.

## Sound

- A very simple bed: faint wind in the mist and a slow water trickle, under the shared ambient volume.
- The creature's voice: one short synthesized note or phrase per feeling, in the key, and a soft chord when you name it right. Nothing else.

## Devices and saves

- Tablet first, nice on a phone. Pointer Events, touch and hold. Pause and silence when the page is hidden.
- **One device, local storage only**: a small record under `calmwell:lull`. No account, no sync. Reset progress hatches a new creature.
- This is the first game that keeps a world over days, which differs from the design system's rule to save little. The design system notes it when the game is built.

## Open questions

- **What does the creature look like?** Chosen for now: an orb with wings and a face. Alternatives: a fur ball with a soft noisy edge, or an abstract shape that is only a body and a pair of eyes. The code keeps the body replaceable, and a prototype could offer two or three creatures to switch between, in the settings or on the intro, to feel which one is cutest and easiest to read.
- **How many feelings?** Five now. More (an eight-part wheel) means more faces and more voices; it is a later step.
- **How strong is naming?** It eases a feeling a little. Too weak and it has no point; too strong and it becomes a button that fixes the mood. To tune.
- **Does the player see the cause?** Events are shown, but a quiet feeling with no visible reason may also happen, as feelings do. Open.
- **Is the last-day strip the right thing to come back for?** If it's too faint, the alternatives are one line of text on arrival, or a few coloured motes left floating on the water.
- **Sleep:** by the local hour (chosen) or by a stretch of no input. The first is simpler and gives a real morning; the second has no clock at all.
- **Time cap.** 24 hours (chosen). A longer cap with a longer strip would make a holiday return a bigger catch-up, but the strip is harder to read.
- **Tuning:** event chances, the decay time (a strong feeling halves in about five minutes) and the 100 to 240 s between live events are first guesses. `?ago=8` in the URL pretends the last visit was 8 hours ago, to see a catch-up.
- **Decided for this prototype:** silent onboarding, no calendar, one creature, no companions, no breathing practice, one device with local storage.

## Next step ideas (for review)

- **Breathing together:** a paced circle the creature settles with, borrowed from [Breath](Breath.md).
- **Stroking and offering:** drag across it, or give it a leaf or stone. Moods respond differently.
- **A fuller wheel:** eight feelings instead of five, and blends of two.
- **Creatures to switch between:** a few bodies and temperaments.
- **A place that grows:** a pond, plants and small gifts, slowly added with its bond.
- **Visitors:** a second small creature passing through on some days.
