# Lull

**Status: redesign, being built step by step (see Prototype plan); steps 1 to 5 are in, and from step 6 the random gifts (six drawings, five tunes). Not built yet: more expression and entries.** The first prototype was a feelings viewer: hold, and tap the dot that names the mood. It was quiet but had nothing to do, and this design replaced it. In the game it is called Lull (Polish: Ukojek). Id `lull`.

**Kind: Experience.** *A small light with big feelings. Play with it, read how it feels, and let it rest.*

A toy with a slow tamagotchi loop: you play, it gets tired, you leave it alone, it recovers, and it has a surprise for you when you come back. The same three gestures do different things depending on how it feels, and finding out what they do is the game.

## Pillars

- **A toy first.** No goal to fail. Touch things and see what happens.
- **It always answers.** Every touch gets a picture, a movement and a sound, even when the answer is "no".
- **Read it, then react.** Its body says how it feels. What you do next changes how it feels.
- **Something to do, then nothing to do.** A tired creature is the "watching paint dry" part.
- **Nothing is lost.** It cannot die, shrink or be spoiled, and absence is never punished.
- **No numbers.** No bars or streaks. No reminders unless you ask for one.

## The scene and the creature

Dithered mist, a mirror-dark floor of water, the creature floating above it and its reflection below. The creature is the only light, and its colour tints the room.

The creature is a glowing orb with two stub wings, eyes and a mouth. It is defined by a few numbers, so the body can be changed later.

## Gestures

There are no activity buttons. Three gestures work anywhere, at any time. Each leaves its own mark in the world, so you can see what you did before the creature answers.

| Gesture | How | What appears | Energy it costs the creature |
| --- | --- | --- | --- |
| **Tap** | Touch and let go quickly. Counts on release | Sparkles and a tickly sound | some |
| **Drag** | Move the finger | A few bubbles, scattered off the path and drifting away; it darts after them and pops them with a pluck | most |
| **Hold** | Stay still. Grows while held, as in Mandala | Warm light spreading from the finger | none |

The meaning comes from the creature's answer. The first visit teaches them one at a time, and the book of discoveries hints at the rest. While it sleeps, a drag leaves a pale fading trail instead of bubbles.

## What drives it

Two layers.

- **Feeling:** one at a time out of five. It decides how the creature answers.
- **Body:** lively, winded, worn out or asleep, from its energy. It decides how much it can do.

### Feelings

| Feeling | Looks like | Sounds like |
| --- | --- | --- |
| **Calm** (resting state) | Cream, half-closed eyes, steady float | One soft note |
| **Glad** | Bright, wide eyes, loops, quick wings | Rising notes |
| **Startled** | Rose, shrunk, round eyes, flickers, darts back | High trill |
| **Sad** | Plum, low and dim, droopy eyes | Falling pair |
| **Cross** | Ember, puffed, narrow eyes, turns away | Low grumble |

### How a touch changes it

| It feels | Tap | Drag | Hold | Left alone |
| --- | --- | --- | --- | --- |
| **Calm** | Startled, a small jump | Chases the bubbles; after a few, **Glad** | Leans in and purrs | Stays; after long, **Sad** |
| **Glad** | Dodges, giggling: a game of catch | Pops the bubbles, loops | Settles to **Calm** | Calms slowly |
| **Startled** | Worse; again and it is **Cross** | Hides from the bubbles | Creeps closer, turns **Calm** | Calms slowly |
| **Sad** | **Cross** | Only watches | Comforted, turns **Calm** | Lingers |
| **Cross** | Stays longer, huffs | Stays longer, swats the bubbles away | Turns its back | Peeks over its shoulder, then **Calm** |

This makes short paths worth finding: a sad creature is held until calm, then given bubbles until glad. A strong feeling also fades by itself over a few minutes. Each creature is a little jumpier or sulkier than another.

### The room

Now and then something happens while you watch: a ripple or a far rumble (**Startled**), a drifting spark it chases (**Glad**). Each is seen or heard, so the cause is clear.

## Getting tired

Tiredness must read as the creature's own act, not as the game stopping. It never ignores a touch.

| Body | What you see and hear | Answer to a touch |
| --- | --- | --- |
| **Lively** | Bright, quick | Full |
| **Winded** | Puffs, floats lower, yawns, misses a catch | Slower and shorter |
| **Worn out** | Flops onto the water with a sigh, dims, breathes slowly | Opens one eye, watches the sparkles, mumbles |
| **Recovering** | Glow returns bit by bit, a stretch and a shake | A happy chirp: it comes to you |

**Patience** is how long it puts up with being pushed while worn out or asleep. It has no number but a clear ladder, one step for each push: a groan, a look away, a huff with a small ember puff, then **Cross**, back turned. Leaving it alone walks back down the ladder.

Rest brings energy back: about 30 minutes awake, 10 asleep. About five minutes of play wears it out, and play with a glad creature tires it faster: it gives everything.

## Night

From 22:00 to 07:00 local time it is asleep. The gestures are the same and turn quiet:

- **Hold:** company. It curls up to the warmth.
- **Slow drag:** rocking, with a soft hum, and a pale trail.
- **Single tap:** lights a faint star, which it watches half-asleep.

Fast drags and tapping wake it, and waking costs patience.

## Discoveries

A small book of things that can happen, in the spirit of Yoshi and the Mysterious Book. It is a record of what you found, not a task list.

- An entry unlocks the first time it happens, with a soft chime and a small card.
- A locked entry shows only its name, which is the hint.
- The book button appears with the first discovery.
- A new entry should be easy to add: its name, its hint and the moment that unlocks it.

First entries, names to be refined:

| Name | Unlocked when |
| --- | --- |
| Good morning | You wake it for the first time |
| Tickles | You tap a glad creature |
| Bubble chaser | Catching bubbles makes it glad |
| Warm hands | Holding comforts it |
| Brave again | Holding calms a startle |
| From blue to bright | Sad to glad in one visit |
| Too much! | You make it cross |
| Making up | It forgives you |
| All tuckered out | It wears itself out |
| Shh | You rock it back to sleep |
| Star counter | You light five stars in a night |
| For me? | You open a gift |

## When you are away

It rests: after a long absence it comes back with full energy and patience, calm or asleep by the hour. Nothing else is simulated.

- **A gift:** after about 3 hours away, something is floating on the water. Touch it to unpack: a drawing or a tune, picked at random.
- **One gift only.** An unopened gift waits. An opened one is gone when you leave.

## Home screen nudge

Off unless you turn it on. After the first gift the game asks once; the choice can be changed later. When a gift would be waiting, the Lull card on the Calmwell home screen glows softly and says it has something for you. No browser notifications.

## The first visit

No intro screen. A dark room and a dim sleeping orb, and one line: something small is asleep on the water, touch it. Touching it wakes it: it looks up, finds your finger and follows it. Then three short lessons, each line staying until it is done:

1. **Drag** to blow bubbles; it catches a few and turns glad.
2. **Tap** close to the glad creature: a game of catch. (If it calmed down meanwhile, the line asks for more bubbles.)
3. **Hold** your finger still near it: it leans in and purrs.

A last line says that is tap, drag and hold, and that each touch does something different. An unfinished lesson picks up on the next visit.

## Messages

One line at the bottom (the shared message line), with plain words for what the body says:

- **On arrival:** day or night and what that means (awake and ready to play; asleep, with the three quiet gestures), or that it is worn out, or that something is floating on the water. Night falling and morning are told as they happen.
- **Changes you might miss:** getting tired, worn out (let it rest, it gets up on its own), rested again, sad from being left alone, glad (tap it for a game of catch).
- **When it seems stuck:** a cross, startled or sad creature that you keep touching, or that stays so for a while as you play, gets a hint of what helps: leave it alone, or hold still near it. Pushing a worn-out or sleeping creature says to let it rest or sleep.

Each hint shows at most once in a while, and none during the first visit's lessons.

## Sound and feedback

Animation and sound carry the game, so they get as much work as the mechanics.

- Every gesture has its own mark and sound, shaped by the feeling.
- A change of feeling is a visible moment (a shiver, a puff, a bloom of colour), never a silent colour swap.
- The body language reads with the sound off, and the voice reads with eyes on something else.
- A faint bed of wind and water under it, on the shared ambient volume.

## Saves and devices

- Tablet first, nice on a phone. Pointer Events. Pause and silence when the page is hidden.
- Local storage only, under `calmwell:lull`: last visit, energy, patience, feeling, discoveries, an unopened gift and the nudge choice. Reset progress starts over.

## Prototype plan

Each step is playable and tested before the next. Placeholders first. The scene, face and sounds of the first prototype are reused.

1. **The toy.** Three gestures with their marks and sounds, and a creature that follows, dodges and leans in. No feelings yet. The question: is it nice to touch?
2. **Feelings.** The five feelings, the table of changes, transitions and room events. Debug commands.
3. **Tiring.** Body states, patience, recovery, night.
4. **Discoveries.** The book, the cards, the first entries.
5. **Coming back.** Rest, one fixed placeholder gift, the first visit, the home screen nudge.
6. **Refine.** Random drawings and tunes, more expression, more entries.

**Debug commands** in the browser console, added along the way: set a feeling or energy, fast-forward hours, trigger a room event or a gift, unlock or clear discoveries, print the state.

## Open questions

- **Hold on a cross creature.** It turns its back for now. Alternative: a patient hold wins it over, which is kinder but makes holding the answer to everything.
- **Is Sad reached often enough?** It only comes from being left alone while playing is open. It may need another cause.
- **A small return moment.** Should something be there besides the gift, such as a leaf on the water to play with? Not in the plan yet.
- **Rest times.** To be playtested.
- **A drag that is slow or fast.** Night depends on telling them apart. If that is unclear, any drag rocks it and only tapping wakes it.
- **A tap on a calm creature.** Any tap startles it now, a far one only a little. Alternative: a far tap only makes it look, so only a near one startles.
- **First visit with or without words.** The lessons are taught with lines of text. Alternative, closer to the first idea: no words, and the creature shows what to do (glancing at an empty spot until you touch it).
- **How much play with a glad creature costs.** Now 2.5 times as much, and being glad tires it a little by itself.
- **Numbers to playtest:** sad after 4 minutes alone; a patience step back every 20 seconds alone; fully rested after an hour away; a fast drag over about 900 px/s; two taps within 1.2 s wake it at night; a slow drag of about 4.5 s rocks a woken creature back to sleep.

## Next step ideas (for review)

- **Creatures to switch between:** a few bodies and temperaments.
- **More gestures or toys:** flick a spark to fetch, tap a rhythm for it to hum back.
