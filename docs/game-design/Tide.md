# Tide

**Status: prototype** (`src/tide/`), not in the launcher yet. Polish name: Przypływ. Called Tideline while it was a design.

*Experience.* You draw on a dark shore at dusk with **generative brushes**: lines that stream along your stroke, watercolour washes, rings, coral, a web, patchwork. You also have **tools that work with what is there**: smear, swirl, comb, halo and mosaic. Each brush comes from a technique used by generative artists, and each one grows from what is already drawn. Every minute and a half a **tide** sweeps up the shore. It carries colour up and back, wears the picture away, and leaves foam and things at its edge, made from the colour it took. Between tides, wind, rain, crabs, a gull, a snail and passing clouds change the picture too. Nothing stays and nothing can be undone. What you enjoy is making the picture, watching the shore change it, and making something new from what is left. The ambient sound is made from what is on the shore, so the picture can be heard as well as seen.

## Why this game

Two games already have impermanence at their centre. [Mandala](Mandala.md) lets music fade and [Hearth](Hearth.md) is a fire that is always changing. Tide does the same for pictures: you make something beautiful, and it is not yours to keep. The idea comes from sand mandalas, from marks drawn on a beach below the tide line, and from wabi-sabi.

Drawing games were set aside before (see [ideas](_ideas.md)) for two reasons: the fun depended on drawing skill, and strokes looked rough in dither. Tide answers both:

- **The skill is in the brush.** A gesture only gives a direction, a place to start or an area. The brush does the craft, so a scribble becomes something worth looking at.
- **Marks are made for the grid.** Every brush lays dots, lines, hatching and washes into the pixel grid, and the dither is how they are drawn.

## Pillars

1. **Any gesture looks good.** No brush should need a steady hand. A child's scribble and a careful stroke both end up as something pretty, only different.
2. **Partial control.** Brushes keep going a little after you lift your finger. You guide them and they finish. (Tyler Hobbs calls this "incomplete control".)
3. **One shore, not a set of stamps.** Every brush reads what is already drawn and grows from it or around it. Every tool and every event moves the same paint. Marks blend, push each other and answer each other.
4. **The shore keeps changing.** The tide, the weather and the visitors change the picture on their own. Something happens about every half minute.
5. **The picture is heard.** The ambient bed comes from what is on the shore. An empty shore is just surf.
6. **Nothing to achieve and nothing to take back.** No goal, score, saving or undo.

## How to play

Choose a brush or a tool and a pigment from the tray at the left edge, then draw anywhere on the shore above the sea. Several fingers can draw at once.

The bar has one button, **Tide**, which calls a high tide now, after a short draw-back. A high tide clears the shore. In Polish the button is "Fala", since the title is already "Przypływ".

There is no undo and no eraser. The sea is the eraser.

## The shore

The shore is one picture that everything works on: paint, the wetness of the sand, and a hidden flow.

- **Paint** is colour and how much of it there is. New paint lays over old paint, so a dark pigment covers a light one. Tools, the tide and events move paint and mix it.
- **Wetness.** A wash, rain, the tide and a snail's trail wet the sand. On freshly wet sand paint bleeds a little, and smears and swirls reach further. Wet sand darkens and shines with the dusk sky, then dries over about 20 seconds.
- **Edges.** Brushes see where existing marks begin and end. Current lines run along edges and bulge around marks, coral wraps around them, echo rings flow around them like contour lines, Halo rings them, and a snail follows them.
- **The flow.** A hidden flow runs across the shore. Current follows it and bends it, so later currents follow earlier ones. Weed left by the sea lies along it.

## The brushes

Each brush is one technique, simplified so it can be used with a finger. Drag is the main gesture. Tap makes a small version. Resting the finger still at the end of a stroke lets the brush grow more where it can, up to about one and a half times.

### Makers: they lay colour

| Brush | Touch | What it makes | Source |
| --- | --- | --- | --- |
| **Current** | Drag | A wide bundle of lines that swell and thin as they go. Each line trails your stroke at its own pace and turns only so fast, so a quick gesture leaves the lines behind, and turns open into wide curves. They bulge around marks they meet and pass under each other. After you lift they stream on along the flow and along the edges of other marks, never crossing, until they thin out. | Flow fields and Fidenza, Tyler Hobbs |
| **Wash** | Drag or scrub | Soft, translucent blots of many faint layers, darker where they pool at the edge. Each blot wets the sand, pushes the paint under it out towards its rim and lets it bleed, so a wash over a drawing softens and stains it. | Polygon-deformation watercolour, Tyler Hobbs |
| **Echo** | Draw a line or a loop | Rings spread out from the stroke at the pace of your gesture, like rings around a stone. No ring crosses a mark, so they flow around what is drawn. | Offset curves and gesture replay, Zach Lieberman |
| **Coral** | Tap, then hold | A ring grows and folds into a crowded frill for as long as you hold and a couple of seconds after, without crossing itself. It runs along the edges of marks and wraps around them. Dragging while you hold steers it. | Differential growth, Anders Hoff |
| **Swarm** | Tap, or drag for more | Releases slow drifting circles, barely visible. Where two overlap, a faint line joins their centres, and the lines build up into a web. The circles linger over drawn marks, take a little of their colour, and gather around what the sea left. | *Process* series, Casey Reas |
| **Patchwork** | Drag out a rectangle | The rectangle splits into cells, and the cells into smaller cells, each filled with stripes, dots, rings, a halftone or a solid colour, in shades of the chosen pigment. Over something drawn a cell leans a little toward the colour underneath. | Recursive subdivision and pattern fills, Manolo Gamboa Naon |

### Movers: they work with what is there

They take no pigment. The first three move paint; the other two remake it.

| Tool | Touch | What it does |
| --- | --- | --- |
| **Smear** | Drag | Your finger drags the paint along, like a finger through wet paint. |
| **Swirl** | Press and hold, or circle | Twists the paint around your finger, faster the longer you hold. Circling sets the direction. |
| **Comb** | Drag | Pulls everything into combed, wavy bands, as in paper marbling. |
| **Halo** | Brush over marks | The edges of marks under the brush ring outward in their own colours, like contour lines around islands on a map. A faint circle shows the brush's reach while you drag. Resting at the end gives more rings. |
| **Mosaic** | Drag out a rectangle | The rectangle splits into tiles, set from the middle outward. Each tile is cut from another patch of the picture nearby, turned or mirrored, with a thin gap of bare sand around it: a mosaic made of your own picture. |

Halo is Echo's answer to what is already drawn. Echo makes new rings in your pigment; Halo makes rings from the marks that are there.

**Pigments:** five light ones (cream, glow, ember, rose, olive) and three dark ones (plum, slate, moss). The dark ones are muted dusk shades, so they sit in the same picture as the light ones instead of standing out. They are deep enough to cut into the light ones and still read on the sand.

The tray shows icons in two columns, drawn sharp at full resolution: the six makers, the five movers, then the pigments, light on the left and dark on the right. The selected brush's name hangs under the tray without changing its width. On a landscape phone the three groups sit side by side. Each stroke has its own seed, so the same gesture never quite repeats.

Simulated brushes (Current, Coral, Swarm) have a fixed budget each, and the oldest growth settles first.

## The tide

### Rhythm

- A tide comes about every **90 seconds** and takes about **12 seconds** to cross.
- Tides come in a cycle of four: low, middle, low, then a **high tide**. A low tide reaches about three quarters of the shore and a middle tide almost all of it, so every tide changes most of the picture. A called tide is a high tide, and the cycle starts again after it.
- The clock starts with your first mark. After a high tide clears the shore it waits for your next one.
- **The shore keeps its own time.** If you leave the game (another tab or app) and come back, everything that was growing has finished, and the tide has kept its clock. If a tide came due while you were away, it comes in as you return.
- **Warning.** About ten seconds before a tide the sea draws back: the water's edge at the bottom pulls away, the surf goes quiet and the bed thins out. The first time this happens, a line says "The tide is coming in."

### What it does

The front runs up the shore from the sea's edge and back.

- **Rising**, it carries paint near its front up the shore, so marks stretch upwards.
- **Falling**, the backwash drags paint near its edge back down and sideways.
- **Under the water** paint wears away: a little in a low tide, more in a middle one, more in deeper water than near the front. At its height a high tide takes everything, including what earlier tides left.
- It wets the sand it covers, which shines as it dries.

Old current lines no longer block new ones after a tide.

### What it leaves

When the water has gone back, a **tideline** marks its farthest reach (after a high tide, along the top of the shore): a band of foam lace, plus things it carried. **The colour it took is what it leaves**: the foam and the things are tinted with colours the water passed over. What it leaves also follows the colour:

- **Shells:** small discs with rings, from warm colours.
- **Pebbles:** tightly packed circles, from dark colours.
- **Weed:** loose strands along the flow, from green colours.
- **Glass:** rare small pale glints that twinkle.

The more the tide took, the more things it leaves, up to six. The foam is paint, so it can be smeared and the next tide moves it. Things stay whole and can be moved: wind, the movers and the next tide shift them. A later tide takes about half of the things it reaches and carries the rest to its own edge.

## Between tides

Something happens every 20 to 40 seconds, never the same thing twice in a row, and not just before a tide. The first time each one happens a line names it ("A gust of wind.").

| Event | What happens |
| --- | --- |
| **Wind** | A gust sweeps across the shore in a band and smears everything in it, a little, in its direction. Grains of sand fly with it, and things roll along. A breath of wind crosses from one side to the other. |
| **Rain** | For about seven seconds drops fall. Each one wets the sand, pushes the paint into a small ring and lets it bleed. Soft hiss and drips. |
| **Crabs** | Two to four crabs run sideways across in short dashes. They leave dotted tracks tinted by what they cross, drag a little paint with them, and stop at marks now and then. Tiny clicks. |
| **Gull** | A gull walks across leaving three-toed prints, light on bare sand and dark on paint. It heads for something the sea left, pecks at it and moves it or takes it. It calls when it arrives and when it pecks. |
| **Snail** | A snail follows the edge of a mark for about forty seconds, leaving a faint shining trail. |
| **Cloud** | A cloud's shadow passes over the shore. Warm paint glows under it, and the bed dims. |

Fish shadows move slowly in the sea at all times.

## Sound

The ambient bed is made from the picture. About once a second the game reads a coarse summary of the shore and of what you have recently drawn. That summary sets the levels and colour of a small fixed set of voices. The sound changes slowly, as the picture does, and it is never a sequencer. What you drew fades from the bed over a few minutes, and each tide halves it.

| Source | What you hear |
| --- | --- |
| The sea (always) | Surf in filtered noise, swelling and breathing. It draws back before a tide. |
| Light paint | A G drone that opens up, gaining upper partials, as the shore gets brighter. |
| Dark paint | A low D under the drone. |
| Warm against cool | The chord's voicing: brighter Gmaj9♯11 when the picture is warm, darker and closer to E minor when it is cool. |
| Current | A few slow held tones. The main direction of your currents chooses the notes, which glide when it changes. |
| Wash | A soft pad, as loud as the amount of wash. |
| Echo | A soft bell from time to time. |
| Coral | Low wooden bubbling while it grows, sparser once it settles. |
| Swarm | Tiny glassy taps each time two circles meet. |
| Patchwork | A slow music-box figure from the last patchwork's cells. More cells give more steps. |

**Placement:** where you drew sets the pan, and height up the shore sets the register for the swarm's taps, the patchwork figure and the tide's notes.

**While you draw**, each brush and tool has its own quiet sound on the effects bus, as loud as the stroke is fast: a breathy rush for Current, a wet brush for Wash, a soft whistle for Echo, paper for Patchwork, a low drag for Smear, a rising whirl for Swirl (it grows as you hold), gravel for Comb, a thin whistle for Halo, paper for Mosaic. Coral bubbles faster while it grows, and each patchwork cell and mosaic tile clicks faintly as it appears.

**The tide plays the picture.** As the wave front crosses the shore it sounds what it meets, like a music-box comb. The colour sets the timbre (light paint rings glass and bell, warm paint a flute, dark paint low wood), height sets the pitch on a G pentatonic scale, and coverage sets the loudness. A few notes a second at most. This is the one moment the image is played as a score. Afterwards there is a quiet of drips.

Following the [design system](../design-system/README.md), voices are wavetables and pre-rendered buffers, few of them, with one shared reverb.

## Look

- **Ground:** dark wet sand at dusk, near `--bg`, with a fine grain. The sea runs along the bottom edge in plum and night, with a cream foam edge and small waves breathing at it.
- **Pixel size:** twice the density of the fine level (a dither cell of 1 to 1.5 CSS px on most screens). This game alone goes under the design system's 2 CSS px floor, so thin lines, rings and patterns can be told apart and smears look like paint. There is no pixel-size setting.
- **Paint builds up.** How much paint lies in a cell sets its step from sand to colour, dithered. Thick light paint goes on to a warm highlight. Mixed paint is the average of its colours.
- **Alive things** (growing coral, swarm circles, things the sea left, visitors, the patchwork's rectangle) are drawn the same way, over the paint.
- **Colour limits.** Paint saturates at full coverage rather than turning brown. The tide keeps an overworked picture from turning into mush.

## Guidance

The intro shows kind, name, a description ("Draw on the shore with brushes that grow and tools that stir. The sea and the weather keep changing it."), Begin, and a How to play sheet in three lines: makers and movers, the tide and the visitors, no undo and the Tide button. In play the message line says, once each:

- "Draw anywhere." on an empty shore.
- "Brushes keep growing after you lift." after the first stroke of Current, Coral or Echo.
- "These use what is already there." when a mover is first picked.
- "The tide is coming in." at the first warning.
- "The tide leaves what it took at its edge." after the first tide.
- The name of each event the first time it happens.

Haptics: a soft tick when a stroke starts, and a long, faint rumble as the tide crosses.

## Relation to other games

- **[Mandala](Mandala.md)** lets music fade out by itself. In Tide, pictures are taken by the tide on a clock, and something is left each time.
- **[Hearth](Hearth.md)** and **[Lull](Lull.md)** are endless toys. Tide is endless too, and the tide gives it a rhythm.
- **[Resonance](Resonance.md)** draws sand into patterns by sound. Tide goes the other way and turns the picture into sound.
- **[Shore](Shore.md)** is an island at sunset to walk. Tide is the sand underfoot, close up.

## Risks

- **Losing something you love.** A tide can feel like a punishment, and there is no undo. The warning, the partial tides and what each tide leaves should make it feel like a turn in a conversation. A play-test should check whether people wait for the tide or dread it.
- **Too busy.** An event every half minute, a tide every ninety seconds and nine tools may be too much for a calm game. The rates need tuning in play.
- **Mud.** Smearing, combing, bleeding and the tide all mix paint. The palette and the tide push against mud, but it needs tuning on real pictures.
- **Cost.** One full-screen pass a frame at twice the usual density, plus brushes that read the picture back. Fine on a desktop GPU; untested on phones.
- **Generic generative look.** Without restraint it could look like a demo reel. The shared ground, the palette and the dither must make all the brushes look like one picture.

## Open questions

- **Tide interval.** Default: about 90 s, in a cycle of low, middle, low, high. Alternatives: a setting (Slow, Normal, Quick); a cycle tied to real time, as in Lull; tides only when called.
- **Event rate.** Default: every 20 to 40 seconds. Alternatives: rarer and bigger; more often when the shore is busy and less when it is quiet; tied to the tide cycle (rain before a high tide, crabs after a low one).
- **Keeping anything.** Default: nothing is saved, and the shore is new on each visit. Alternatives: a picture taken just before each tide, held in a short strip that fades too; save an image to the device; on return, find what many tides have left.
- **Undo.** Default: none, since the game is about letting go. Alternative: an undo that works only until the next event or tide touches the stroke.
- **The tide's direction.** Default: always up from the bottom edge. Alternatives: from a different edge each time, or at an angle, so marks are moved in new directions.
- **How many tools.** Default: six makers and five movers, in one tray. Alternatives: start with a few and open more as tides pass; a set chosen per visit.
- **Dark pigments.** Default: three muted dusk shades on the same dark ground. Alternative: a lighter, mid-tone wet sand, so both light and dark pigments show on bare sand.
- **The called tide.** Default: a high tide that clears the shore. Alternatives: the next tide of the cycle, so calling only brings it sooner; a long press for a high tide.
- **High tide.** Default: it takes everything at its height. Alternative: it wears the picture like the other tides, only harder, so dense marks can survive it.
- **Halo's place.** Default: a mover, and Echo makes rings only from your stroke. Alternatives: Echo's rings also wake echoes from the edges they reach, as Halo does but fainter; Halo as a maker that rings marks in the chosen pigment.
- **Mosaic's sources.** Default: tiles come from patches near the rectangle, preferring painted ones. Alternatives: only from inside the rectangle (a shuffle); from anywhere on the shore; a tile keeps its source's place but is turned (a rotated grid).
- **Tray.** Default: two columns at the left edge. Alternatives: a mirrored tray for the left-handed; one button that opens the tray, leaving the whole shore to draw on.
- **Play-test first.** Whether the brushes feel like one shore, whether the movers are fun, whether the events and the tide feel like gifts or losses, and how it runs on a phone.

## Next step ideas (for review)

- **Roots:** branching filaments that grow from a point and avoid each other (hyphae, Anders Hoff; Substrate, Jared Tarbell).
- **Moon phase:** the real moon sets how high the tides reach today.
- **More visitors:** a heron that stands still for a while; jellyfish stranded by a tide that glow faintly; birds that land on things the sea left.
- **Bioluminescence:** at night the tide's foam and the glow pigment light up in the water.
- **Duet with the sea:** brushes that answer what the last tide left, such as coral that grows only on things the sea left.
- **Agents for more brushes:** Swarm's idea, small agents released by a stroke that wander and draw, used for other brushes.
