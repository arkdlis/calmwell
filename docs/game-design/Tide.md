# Tide

**Status: prototype** (`src/tide/`), not in the launcher yet. Polish name: Przypływ. Called Tideline while it was a design.

*Experience.* You draw on a dark shore at dusk with **generative brushes**: a stroke drops sand that frays into drifting copies, bends a current that many lines follow, grows coral, or sends out rings. Each brush comes from a technique used by generative artists. Every minute and a half a **tide** sweeps up the shore. It erases some marks, changes others, and leaves new things at its edge, made from the colour it took. Nothing stays. What you enjoy is making the picture, watching the sea change it, and seeing what it left. The ambient sound is made from what is on the shore, so the picture can be heard as well as seen.

## Why this game

Two games already have impermanence at their centre. [Mandala](Mandala.md) lets music fade and [Hearth](Hearth.md) is a fire that is always changing. Tide does the same for pictures: you make something beautiful, and it is not yours to keep. The idea comes from sand mandalas, from marks drawn on a beach below the tide line, and from wabi-sabi.

Drawing games were set aside before (see [ideas](_ideas.md)) for two reasons: the fun depended on drawing skill, and strokes looked rough in dither. Tide answers both:

- **The skill is in the brush.** A gesture only gives a direction, a place to start or an area. The brush does the craft, so a scribble becomes something worth looking at.
- **Marks are made for the grid.** Nothing is a smooth line laid over the dither. Every brush lays grains, dots, hatching and washes into the pixel grid, and the dither is how they are drawn. This is close to how sand-spline and stippling artists already work.

## Pillars

1. **Any gesture looks good.** No brush should need a steady hand. A child's scribble and a careful stroke both end up as something pretty, only different.
2. **Partial control.** Brushes keep going a little after you lift your finger: lines keep flowing, coral keeps growing, rings keep spreading. You guide them and they finish. (Tyler Hobbs calls this "incomplete control".)
3. **The sea takes and gives.** No mark is permanent. Every tide leaves something new, made from what it took.
4. **The picture is heard.** The ambient bed comes from what is on the shore. An empty shore is just surf.
5. **Nothing to achieve.** No goal, score, saving or verdict.
6. **Few, warm colours.** Calmwell's palette on a dark ground. Pictures should look rich, never muddy.

## How to play

Choose a brush and a pigment from the tray at the left edge, then draw anywhere on the shore above the sea. Several fingers can draw at once.

| Bar button | What it does |
| --- | --- |
| **Undo** | Takes back your last stroke, until a tide has reached it. Ctrl+Z does the same. |
| **Tide** | Calls a high tide now, after a short draw-back. This is the only way to clear the shore. In Polish the button is "Fala", since the title is already "Przypływ". |

There is no eraser. The sea is the eraser.

## The brushes

Each brush is one technique, simplified so it can be used with a finger. Drag is the main gesture. Tap makes a small version: a curl of sand, a short bundle of current lines, one blot, a stone's rings, a small patchwork. Resting the finger still at the end of a stroke lets the brush grow more where it can (more sand copies, longer current lines, more echo rings, deeper patchwork), up to about one and a half times.

| Brush | Touch | What it makes | Source |
| --- | --- | --- | --- |
| **Sand** | Drag | Your stroke becomes a line of fine grains, followed by fainter copies that fray more and more as they drift to one side, like sand blown off a ridge. | Sand spline, Anders Hoff (Inconvergent) |
| **Current** | Drag | Bends the shore's hidden flow along your stroke. From where you started, long lines of varying width stream along the flow, never crossing, until they thin out. Later currents bend the same flow, so earlier lines and new ones meet. | Flow fields and Fidenza, Tyler Hobbs |
| **Wash** | Drag or scrub | A soft blot of pigment made of many faint, slightly different layers, with darker edges where it pools, like watercolour. | Polygon-deformation watercolour, Tyler Hobbs |
| **Echo** | Draw a line or a loop | The stroke repeats outward as offset contours, like rings around a stone. The first contour redraws itself at the pace of your gesture, so the drawing keeps your hand's timing. | Offset curves and gesture replay, Zach Lieberman |
| **Coral** | Tap, then hold | A small ring grows and folds into a crowded frill for as long as you hold, filling the space without crossing itself. Dragging while you hold steers it. | Differential growth, Anders Hoff |
| **Swarm** | Tap, or drag for more | Releases a few slow drifting circles, and more along a drag. Where two overlap, a faint line joins their centres, and the lines build up into a web over a minute. | *Process* series, Casey Reas |
| **Patchwork** | Drag out a rectangle | The rectangle splits into cells, and the cells into smaller cells. Each is filled with stripes, dots, rings, a halftone or a solid colour from the current pigment and its neighbours. | Recursive subdivision and pattern fills, Manolo Gamboa Naon |
| **Rake** | Drag | Combs whatever is already there into parallel grooves, and smooths bare sand into ridges. It is the only brush that changes marks instead of adding them. | The raked gravel of a Zen garden |

The tray shows icons, drawn sharp at full resolution, with the selected brush pressed and its name under the tray. Below the brushes are the **pigments**: cream, glow, ember, rose and olive (plum is too dark on the ground to use as a pigment; olive is lightened a little to read on it). On shorter screens the tray goes into two columns, and on a landscape phone the pigments sit beside the brushes. Each stroke has its own seed, so the same gesture never quite repeats.

Simulated brushes (Current, Coral, Swarm) have a fixed budget each, and the oldest growth settles first. A crowded shore settles sooner, but drawing never stops.

## The tide

### Rhythm

- The tide clock starts with your first mark, so an empty shore is never swept.
- A tide comes about every **90 seconds** and takes about **10 seconds** to cross.
- Tides reach different heights in a cycle of four: low (about a third of the shore), middle (about half), low, then a **high tide** that covers the whole shore and takes everything on it. Most tides take only part of the picture, and every few minutes the sea takes all of it. A called tide is a high tide, and the cycle starts again after it.
- The clock counts only while something you drew is on the shore. What the sea left does not keep it going.
- **Warning.** About ten seconds before a tide the sea draws back: the water's edge at the bottom pulls away, the surf goes quiet and the bed thins out. The first time this happens, a line says "The tide is coming in."

### What it does to marks

The front runs up the shore from the sea's edge and back. Where it reaches, it **takes**, **changes** or **leaves**, depending on the mark. Fresh, thin marks go easily. Dense, settled ones last longer.

| Mark | The tide... |
| --- | --- |
| Sand | Washes most grains away and rolls the rest into small ripple marks along the wave. |
| Current | Bends the lines further in the wave's direction, and breaks thin ones into dashes. |
| Wash | Bleeds it toward the sea and pales it, with frilled edges where it dries (a watercolour bloom). |
| Echo | Takes the outer three rings and leaves the inner ones, slightly moved. Once only the stroke is left, the next tide takes it. |
| Coral | Holds best. It loses some colour and grows one more step, as if fed. |
| What the sea left | Takes about half, and carries the rest to its own edge. The foam lace goes every time. |
| Swarm | Carries the circles to new places. The web fades, and the circles start a new one. |
| Patchwork | Empties some cells to their outline and swaps the fills of others. |
| Rake | Fills the grooves in. |

### What it leaves

At its farthest reach each tide leaves a **tideline** (after a high tide, along the top of the shore): a band of foam lace, plus things it carried. **The colour it took is what it leaves**: the pigment it washed away tints the foam and the things in the band. What it leaves also follows what it took:

- **Shells:** small discs with rings, after Echo and Patchwork.
- **Pebbles:** tightly packed circles, after Sand.
- **Weed:** loose strands along the flow, after Current and Coral.
- **Glass:** rare small cream glints.

The more a tide took of a brush, the more of its things it leaves, up to five of each.

Left things are ordinary marks. Brushes treat them like anything else: Swarm circles collect around them, Echo rings spread from them, and the next tide moves or takes them.

After a tide, the wet part of the shore shines with the dusk sky, then dries back to matte over about 20 seconds.

## Sound

The ambient bed is made from the picture. About once a second the game reads a coarse summary of the shore: how much of each brush and each pigment is there, and where. That summary sets the levels and colour of a small fixed set of voices. The sound changes slowly, as the picture does, and it is never a sequencer.

| Source | What you hear |
| --- | --- |
| The sea (always) | Surf in filtered noise, swelling with the tide clock. It draws back before a tide. |
| Light pigment (cream, glow) | A G drone that opens up, gaining upper partials, as the shore gets brighter. |
| Warm against cool (ember and rose against olive) | The chord's voicing: brighter Gmaj9♯11 when the picture is warm, darker and closer to E minor when it is cool. |
| Sand | A fine granular hiss, like light rain on sand, as dense as the grains. |
| Current | A few slow held tones. The main direction of the flow chooses the notes, which glide when you bend it. |
| Wash | A soft pad, as loud as the amount of wash. |
| Echo | A soft bell that repeats at the rate the rings spread. Larger rings ring lower. |
| Coral | Low wooden bubbling while it grows, sparser once it settles. |
| Swarm | Tiny glassy taps each time two circles meet. |
| Patchwork | A slow music-box figure. More cells give more steps. |

**Placement:** a mark's left-to-right position sets its pan, and its height up the shore sets its register (for Current, Patchwork, Swarm and the tide's notes).

**While you draw**, each brush has its own quiet sound on the effects bus, as loud as the stroke is fast: scratch for Sand, a breathy rush for Current, a wet brush for Wash, a soft whistle for Echo, paper for Patchwork, gravel for Rake. Coral bubbles faster while it grows, Swarm's circles tap as they meet, and each patchwork cell clicks faintly as it appears.

**The tide plays the picture.** As the wave front crosses the shore it sounds what it meets, like a music-box comb. Each brush has its own timbre. Height across the front sets the pitch on a G pentatonic scale, and the amount of the mark sets the loudness. A few notes a second at most. This is the one moment the image is played as a score. Afterwards there is a quiet of drips, and the bed rebuilds as the shore changes. While the sea draws back before a tide, the bed thins to about half.

Following the [design system](../design-system/README.md), voices are wavetables and pre-rendered buffers, few of them, with one shared reverb.

## Look

- **Ground:** dark wet sand at dusk, near `--bg`, with a fine grain. The sea runs along the bottom edge in plum and night, with a cream foam edge and small waves breathing at it.
- **Pigment builds up.** How light a cell is depends on how much has been laid there, and it is dithered through that pigment's own ramp. A thin stroke reads as scattered dots and dense growth as solid light. This keeps every brush textured, and lets the dither do the work instead of hiding it.
- **Pixel size:** fine (about 400 rows), so grains and thin current lines can be told apart. The picture is the scene: nothing in it is drawn sharp. Only the tray, the bar and the message line are.
- **Calm motion.** Marks move while they grow, then settle and stay still until the tide comes. Thin dithered lines that keep moving would shimmer.
- **Colour limits.** Built-up pigment saturates at its ramp's top rather than turning brown. The tide keeps an overworked picture from turning into mush.

## Guidance

The intro shows kind, name, a description ("Draw on the shore with brushes that grow. Every so often, the tide comes in."), Begin, and a How to play sheet in three lines: brushes and pigments, the tide, Undo and Tide. In play the message line says, once each:

- "Draw anywhere." on an empty shore.
- "Brushes keep growing after you lift." after the first stroke of Current, Coral or Echo.
- "The tide is coming in." at the first warning.
- "The tide leaves what it took at its edge." after the first tide.

Haptics: a soft tick when a stroke starts, and a long, faint rumble as the tide crosses.

## Relation to other games

- **[Mandala](Mandala.md)** lets music fade out by itself. In Tide, pictures are taken by the tide on a clock, and something is left each time.
- **[Hearth](Hearth.md)** and **[Lull](Lull.md)** are endless toys. Tide is endless too, and the tide gives it a rhythm.
- **[Resonance](Resonance.md)** draws sand into patterns by sound. Tide goes the other way and turns the picture into sound.
- **[Shore](Shore.md)** is an island at sunset to walk. Tide is the sand underfoot, close up.

## Risks

- **Losing something you love.** A tide can feel like a punishment. The warning, the partial tides and what each tide leaves should make it feel like a turn in a conversation. A play-test should check whether people wait for the tide or dread it.
- **Too many brushes.** Eight is a lot to learn. Each must look clearly different from the first stroke, or the tray is just choice.
- **Mud.** Overlapping brushes and pigments can turn grey and busy. The palette, the saturating ramps and the tide all push against it, but it needs tuning on real pictures.
- **Cost.** Flow lines, growth and agents all running together on a phone, with audio analysis on top. Each brush needs a hard budget.
- **Generic generative look.** Without restraint it could look like a demo reel. The shared ground, the palette and the dither must make all the brushes look like one picture.

## Open questions

- **Tide interval.** Default: about 90 s, in a cycle of low, middle, low, high. Alternatives: a setting (Slow, Normal, Quick); a cycle tied to real time, as in Lull; tides only when called.
- **Keeping anything.** Default: nothing is saved, and the shore is new on each visit. Alternatives: a picture taken just before each tide, held in a short strip that fades too; save an image to the device; on return, find what many tides have left.
- **The tide's direction.** Default: always up from the bottom edge. Alternatives: from a different edge each time, or at an angle, so marks are moved in new directions.
- **How many brushes.** Default: all eight, in one tray. Alternatives: start with three and open more as tides pass; a set of four chosen per visit.
- **Pigments.** Default: five from the shared palette, one at a time. Alternatives: each brush has its own fixed colour; a cool sea hue (slate or teal) only for what the tide leaves.
- **Tide indicator.** Default: only the sea's edge and its drawing back. Alternative: a small, sharp tide mark in the bar that fills.
- **The called tide.** Default: a high tide that clears the shore. Alternatives: the next tide of the cycle, so calling only brings it sooner; a long press for a high tide.
- **High tide.** Default: it takes everything, even what earlier tides left. Alternative: it treats marks like the other tides, only reaching the whole shore, so coral and settled marks can survive it.
- **Tray.** Default: a column at the left edge. Alternatives: a mirrored tray for the left-handed; one button that opens the tray, leaving the whole shore to draw on.
- **Play-test first.** Whether drawing feels good in dither, whether the tide feels like a gift or a loss, and whether eight brushes are too many.

## Next step ideas (for review)

- **Roots:** branching filaments that grow from a point and avoid each other (hyphae, Anders Hoff; Substrate, Jared Tarbell).
- **Moon phase:** the real moon sets how high the tides reach today.
- **Visitors:** a crab or a bird that walks across the shore and leaves tracks, a mark made by neither you nor the sea.
- **Duet with the sea:** brushes that answer what the last tide left, such as coral that grows only on things the sea left.
