# Soar

*Experience.* A first-person glide, as an eagle, over a desert canyon at dusk, threading old stone arches. It is an endless free flight with no timer, no fail state and no way to crash. The pleasure is in the movement, the low sun and a soundtrack that your flying joins in with. Combos are a light layer on top: spotting a chance for a long one and keeping it going. Polish title: Wzlot.

## How to play

| Action | Touch / mouse | Keyboard |
| --- | --- | --- |
| Steer: left, right, climb, dive | Drag anywhere (drag up to climb) | Arrows or WASD |
| Beat your wings | Double-tap | Space |

Dragging brings up a floating stick where the finger landed, and the stick follows a finger that travels past its edge. Double-tap was chosen as the wing beat because it can't be confused with steering: a drag never counts as a tap.

Behind the intro screen the eagle flies itself, high over the canyon. **Begin** hands over control and starts the sound. A flight lasts until you leave; tapping the title returns to the intro and starts afresh. Every visit generates a new canyon.

## Flight

The guiding rule is that nothing snaps or bounces: turns, pitch, lift and speed are all eased, so flying stays calm even when you make mistakes.

- **Speed is energy.** Cruise settles around 30 m/s, dives build up to 80, climbing spends it.
- **You never stall.** Below 16 m/s the eagle flaps on its own, keeps a little speed and climbs gently.
- **Wing beat.** A smooth push forward and up over most of a second, for regaining speed and height. It is deliberately weaker than dives and wind streams (it adds 7 m/s and never takes you past 42). You have three, shown as small bars at the bottom; one returns every 3.5 s. A new beat can't start until the last one has finished (0.8 s).
- **Terrain.** The eagle stays a few metres above ground and water, and starts climbing before it reaches a cliff.
- **Direction.** You can turn about 70° either side of the way down the canyon, never back. Turning gets heavier near that limit.
- **Bounds.** A soft ceiling at 320 m lets you climb high for long dives. Far out over the mesas, the wind eases you back toward the canyon.

## The canyon

One wide, meandering canyon with terraced walls rising to mesas roughly 100 m high. In places a central mesa splits it into two lanes. Wide rivers come and go along the floor and reflect the sky and sun. It is big and open on purpose: there is room to roam, climb and dive.

The floor rolls in long, low swells and rises in scree to the foot of the walls, which are broken into buttresses and gullies. Boulders gather below the walls, and flat-topped acacias and bushes grow in small groves, in about a third of the sections and mostly by the river, with open ground between them. They are scenery you pass over: not solid, and kept clear of the arches.

## Things to fly through

Arches, thermals and wind streams appear only over the canyon floor, never on mesas or walls. Free flight comes first: arches are occasional "thread the needle" moments, and thermals and streams fill the open stretches between them. The canyon is built in 190 m sections, and the chances below are per section.

| Feature | What it does | How often |
| --- | --- | --- |
| **Arch row** | 2 to 4 arches in a line. Their heights follow the melody they play. | 39% |
| **Single arch** | One arch, one note. | 30% |
| **Thermal** | A column of rising motes that lifts you to just above the canyon rim. | Only in sections without arches: one, sometimes two |
| **Wind stream** | A ribbon of flowing threads along the canyon that carries you up to 58 m/s. | Nearly every open section, most of those with arches (they make links easier to chain) |

**Ruins** (pillars, colonnades, broken walls) are scenery. They and the arch stonework aren't solid: touching one is a soft brush that costs a little speed.

## Combos

Arches, thermals and wind streams are **links**. A combo is a chain of links where each comes within **3 s** of the last. It scores **its points × its number of links**, so long chains count far more than single moments. Things to fly through come in clusters with occasional gaps, so the play is spotting a good stretch and carrying speed through it. A combo can't go on forever.

| Link | Points |
| --- | --- |
| Arch | 10, or 30 through its centre |
| Thermal | 20, on entering its core |
| Wind stream | 20, on entering it |
| Whole arch row | 20 per arch, on top of the arches; not a link of its own |
| Stream ride | 20 for each second held in the same stream, which takes some steering; not a link of its own |

- **Speed multiplies** all points: ×1 at cruise up to ×2 at 80 m/s, rounded to steps of 5 so the numbers stay round.
- **The clock waits** while you're inside a thermal or a stream. Riding a thermal to the top doesn't break the chain.
- **Dives don't score.** In later flight, big drops are rare and long slow ones are hard to tell from cruising. Dives are still how you gain speed, and speed multiplies.
- **Nothing is lost** by missing an arch, brushing stone or beating your wings. Only time ends a combo.

The top bar always shows the best combo. Right below it, slightly larger, are the live combo ("Combo 18 × 3"), a thin line that shrinks as the 3 s run out, and a short log of what scored and why ("+30 Arch centre", "+80 Whole row", "+20 Stream ride"). The log sits at the edge of the view, where its movement catches the eye without pulling it from the flight.

When a chain of two or more ends, its total shows large above the wing beats ("Combo 540", or "New best"), then fades after a few seconds. It is kept apart from the live combo so a new chain starting at once doesn't hide it. Only the best combo is saved; the intro shows it too.

## Feedback to the player

- Unflown arches glow faintly and breathe, so they can be spotted from afar; a flown one flares and fades.
- A single message line gives the controls at the start, names the first thermal, wind stream and centre pass.
- Phones vibrate on arch passes (twice for the centre), wing beats and brushes.

## Look

Low-resolution 3D with the Calmwell ordered dither, in a narrow sundown palette: night, ember, amber glow and cream for sky and stone, plum and rose for the ruins and wind streams. A vignette, faint grain and distance haze finish it. Medium pixels by default, so the low-poly canyon reads as painterly; pixel size S / M / L is in the settings menu.

The sun is the centrepiece. It sits low and slightly right of the canyon's heading, so it is near the middle of the view without being dead centre: it hides behind the walls when you fly low and reappears as you climb. The land is lit from a higher angle further right than the visible sun, a deliberate cheat so that not everything is backlit. Long bands of cloud drift low over the horizon, fiery toward the sun and plum away from it, with a few stars above.

**Light and shade carry the near view.** The canyon walls throw long shadows over the floor, and arches, pillars and trees throw theirs toward you. Lit surfaces are ember, shade turns plum, so the two separate by hue as well as brightness.

- **Rock** is banded in beds with dark seams, cut by upright cracks. **Sand** has wind ripples and pebbles, and darkens by the water. This detail fades with distance, so the far canyon stays simple and calm.
- **Ruins** are masonry: piers in courses, a ring of wedge stones with a keystone, drum pillars, fallen blocks. The shapes carry the detail; the stone itself is plain, with soft joints seen only up close, so ruins don't stand out from the calmer land around them. Low sun catches the inside of an arch, which helps to aim for it.
- **The river** reflects the sky, the canyon walls and the arches, broken up by ripples, with a thin bright line along the bank.
- **Mist** lies on the floor in separate drifting banks, rosy in the shade and golden toward the sun. It thins out close to you, so it never hides what you are about to fly through.
- **Speed** shows in the air: dust motes stretch into streaks as you go faster, and wind streams are flowing threads.

The view banks into turns and widens with speed. With reduced motion turned on, there is no banking or widening, sky and water hold still, and motes don't streak.

## Sound

Everything is meant to sound like one composition for a majestic flight at sundown: same key (G lydian), same tempo (72 bpm), same reverberant space.

- **Music:** slow warm synth chords (Gmaj9, Bm11, Em9, D6/9) that fade in, joined by a soft frame drum and shaker, with an occasional high bell.
- **Arches:** clean bells, pitched by the arch's height, so a row plays a short melody. A centre pass adds a second, higher bell; completing a row swells its notes into a chord, and so does a new best combo.
- **Thermals:** a warm synth swell on the current chord.
- **Wind streams:** a wind swoop that crosses from left to right.
- **Flight:** wind that rises with speed, soft wingbeats, a muted whoosh on a brush, and a canyon echo that grows near the walls and fades once you rise above them. The echo stays in time and in tune.

Music and wind follow the Ambient volume; the sounds you trigger follow Effects.
