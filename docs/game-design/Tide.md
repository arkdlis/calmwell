# Tide

**Status: prototype** (`src/tide/`). Polish name: Przypływ. Called Tideline while it was a design.

*Experience.* You draw on a dark shore at dusk with **generative brushes**: a bristle brush, watercolour washes, rings, coral, a web, patchwork, flow-field grains and roots. You also have **tools that work with what is there**: they smear, swirl, comb, ripple, sort, crack, mirror and copy it. Each brush comes from a technique used by generative artists, and each one grows from what is already drawn. Every minute and a half a **tide** sweeps up the shore. It carries colour up and back, wears the picture away, and leaves foam and things at its edge, made from the colour it took. Between tides, wind, rain, crabs, a gull, a snail, passing clouds, rogue waves, eddies and rolling seaweed change the picture too. Nothing stays and nothing can be undone. What you enjoy is making the picture, watching the shore change it, and making something new from what is left. The ambient sound is made from what is on the shore, so the picture can be heard as well as seen.

## Why this game

Two games already have impermanence at their centre. [Mandala](Mandala.md) lets music fade and [Hearth](Hearth.md) is a fire that is always changing. Tide does the same for pictures: you make something beautiful, and it is not yours to keep. The idea comes from sand mandalas, from marks drawn on a beach below the tide line, and from wabi-sabi.

Drawing games were set aside before (see [ideas](_ideas.md)) for two reasons: the fun depended on drawing skill, and strokes looked rough in dither. Tide answers both:

- **The skill is in the brush.** A gesture only gives a direction, a place to start or an area. The brush does the craft, so a scribble becomes something worth looking at.
- **Marks are made for the grid.** Every brush lays dots, lines, hatching and washes into the pixel grid, and the dither is how they are drawn.

## Pillars

1. **Any gesture looks good.** No brush should need a steady hand. A child's scribble and a careful stroke both end up as something pretty, only different.
2. **Partial control.** Brushes keep going a little after you lift your finger. You guide them and they finish. (Tyler Hobbs calls this "incomplete control".)
3. **One shore, not a set of stamps.** Every brush reads what is already drawn and grows from it or around it, and can pick up its colour and push it. Every tool and every event moves the same paint. Marks blend, push each other and answer each other.
4. **The shore keeps changing.** The tide, the weather and the visitors change the picture on their own. Something happens about every half minute.
5. **The picture is heard.** The ambient bed comes from what is on the shore. An empty shore is just surf.
6. **Nothing to achieve and nothing to take back.** No goal, score or undo, and the shore is not kept between visits. A picture can be saved, as a photograph catches a moment that passes.

## How to play

Choose a brush or a tool and a pigment from the tray at the left edge, then draw anywhere on the shore above the sea. Several fingers can draw at once.

The bar has one button, **Wave** ("Fala" in Polish), which calls a high tide now, after a short draw-back. A high tide clears the shore. It is not called Tide, which is the game's name, nor Wash, which is a brush. Beside it, **Save** writes the shore as it is on screen, without the tray and the bar, to a PNG: a faint flash, like a photograph, and "Saved." On a phone it opens the share sheet, so it can go to the photos.

There is no undo and no eraser. The sea is the eraser.

## The shore

The shore is one picture that everything works on: paint, the wetness of the sand, and a hidden flow.

- **Paint** is colour and how much of it there is. New paint lays over old paint, so a dark pigment covers a light one. Tools, the tide and events move paint and mix it.
- **Wetness.** A wash, rain, the tide and a snail's trail wet the sand. On freshly wet sand paint bleeds a little, and smears and swirls reach further. Wet sand darkens and shines with the dusk sky, then dries over about 20 seconds.
- **Edges.** Brushes see where existing marks begin and end. Coral wraps around them, echo rings flow around them like contour lines, Halo rings them, and a snail follows them.
- **The flow.** A hidden flow runs across the shore. Drift bends it and its grains follow it, so later strokes follow earlier ones. Weed left by the sea lies along it.

## The brushes

Each brush is one technique, simplified so it can be used with a finger. Every brush also answers what is already drawn: it can take its colour and push it around, so brushes blend and make texture the way the movers do. Drag is the main gesture. Tap makes a small version. Resting the finger still at the end of a stroke lets the brush grow more where it can, up to about one and a half times.

**Size and option.** Under the tools sit two short rows of steps for the chosen tool; each tool remembers its own. Size: makers go from their base size to twice and three times it; movers go from their base size to about a quarter, a half and almost the whole of the screen's short side, so one Swirl or Comb can transform the whole picture. Patchwork and Mosaic have no size (the rectangle sets it). Drift has a fourth, huge size step that spreads about six times as wide, and two rows of its own that open in a second column beside the others: density (sparse, medium, dense) and grain (fine hairlines, medium, coarse soft streaks). The option is one more choice per tool, given in the tables below. The caption under the tray names the tool and its option, and the colour and push choices when they are not the default.

**Colour and push (makers only).** Two more rows, each brush remembering its own:

- **Colour:** *own colour* (the default) lays the pigment; *picks up colour* carries the colours the brush crosses in a small reservoir and lays them mixed with its own, drifting back to the pigment over bare sand; *only picked-up colour* lays nothing of its own, only what it has picked up, so it fades out on bare sand and works like a mover that draws. Brushes that usually avoid marks (Coral's edge, Roots) go into them when they pick up colour, so there is something to pick up.
- **Push:** *still*, *stirs* (the default) or *churns*. The brush pushes the paint around it as it draws, through a flow in the sand that fades within about a third of a second: Bristle's hairs comb the paint along the stroke, Coral's frill pushes the paint before it, Roots squeeze it aside, Echo's rings ripple it outward, Swarm's circles drag it, Drift's grains blow it along the flow, each Patchwork cell nudges what is under it, and Wash's spreading rim pushes it outward harder or not at all.

Brushes also vary as they go: every brush's shade wanders slightly along the stroke.

### Brushes: they lay colour

| Brush | Touch | What it makes | Source |
| --- | --- | --- | --- |
| **Bristle** | Drag; rest to pool | *Option: round, flat (its width turns with the direction, like a calligraphy brush), dry (few hairs, little paint).* A brush of separate hairs, each carrying its own pigment. Slow, it presses wide; fast, only the middle hairs touch and the stroke thins. As the hairs run dry the stroke breaks into dry-brush streaks, so a long stroke fades out. Resting still, the brush pools and the sand under it wets, so the pool bleeds. Picking up colour, the hairs drag the colours they cross along. The one maker you steer mark by mark: the others grow on their own. | Brush painting, sumi-e |
| **Wash** | Drag or scrub | *Option: dry edges, soft, bleeding (how much it wets, pushes and how long it spreads).* A splash that lands and spreads out over about a second, its edge running ahead in uneven lobes that glisten wet while they move, in many faint layers that pool darker at the rim. Dragging stretches the blots along the stroke; a flick throws small droplets ahead. The spreading rim wets the sand, pushes the paint under it outward and lets it bleed, so a wash over a drawing softens and stains it. Over paint its colour leans toward what is under it, like a glaze, and pigment settles in the grain of the sand in small clumps. Picking up, the water carries colour from blob to blob. | Polygon-deformation watercolour, Tyler Hobbs |
| **Echo** | Draw a line or a loop | *Option: ring spacing, tight to wide. Size: how far the rings reach.* Your line shows faint while you draw and is laid when you lift, with the same soft, water-smudged texture as its rings: wide where you went slowly, thin where you went fast, tapered at the ends and broken here and there like a dry brush. Rings spread out from it at the pace of your gesture, like rings around a stone. No ring crosses a mark, so they flow around what is drawn. A gradient pigment shifts ring by ring. Picking up, a ring takes the colour of the mark it runs beside; only picked, rings show only beside marks, as in Halo. | Offset curves and gesture replay, Zach Lieberman |
| **Coral** | Tap and hold, or drag a shape | *Option: tight folds, loose lobes, or a fan that grows unevenly into fingers.* A ring, or the shape you drag, grows and folds into a crowded frill for as long as you hold and a couple of seconds after, without crossing itself. The detail is the same at every size: a bigger coral starts bigger and grows faster and further. Its outline is a smooth curve, thick where it is old and thin at new growth, and it leaves faint growth lines behind its edge, so its inside fills like agate. It runs along the edges of marks and wraps around them. Each part of the frill keeps the colour it picks up, and a gradient follows its age, so new growth shifts colour. With *churns* it grows through paint instead, folding it outward; with *only picked-up colour* as well it is a mover that draws, a frill made of the picture it pushes. | Differential growth, Anders Hoff |
| **Patchwork** | Drag out a rectangle | *Option: fine, medium or coarse cells.* The rectangle splits into cells, and the cells into smaller cells, each filled with stripes, dots, rings, a halftone or a solid colour, in shades of the chosen pigment. Over something drawn a cell leans a little toward the colour underneath. A gradient runs across the rectangle. Picking up, each dot of the pattern mixes with the paint under it; only picked, each cell is lifted and redrawn as its pattern made of the picture that was there, a halftone of your own drawing. | Recursive subdivision and pattern fills, Manolo Gamboa Naon |
| **Drift** | Tap, or drag | *Option: dust, threads, streams (how long each grain travels). Its own rows: density and grain.* Your stroke bends the shore's hidden flow, then releases grains that trace it for a while, so the flow shows as fine streaks. Along the edge of a mark they turn to follow it. Picking up, grains carry the paint they cross downstream; only picked, they show only as streaks of paint pulled out of marks. | Flow fields, Tyler Hobbs |
| **Roots** | Tap, then hold; drag to plant more | *Option: sparse, bushy, tangled.* Filaments grow from the press, branch and thin, and stop short of each other and of other lines, bending away from marks. Holding grows them longer. Picking up, they seek out paint instead of bending away and draw its colour up their branches. | Hyphae, Anders Hoff; *Substrate*, Jared Tarbell |
| **Ink drop** | Tap, or drag | *Option: one drop, rings (ink and clear water by turns at one spot, as in suminagashi), scatter (a few drops fall around the press).* Drops land as on still water: each spreads into a disc and pushes everything around it outward, so what was there, earlier drops included, is squeezed into thin rings around it. Dragging lets drops fall along the way. The push row sets how far the shove reaches; still lays the drop over what is there. Picking up colour tints the ink with what it lands on; only picked-up colour on bare sand drops clear water. | Suminagashi, paper marbling |
| **Frost** | Tap, or drag | *Option: needles (long, curving, few side shoots), ferns (dense and regular), stars (small six-armed crystals, scattered).* Ice crystals grow out from the edges of the marks near the press, facing away from the paint; on bare sand they grow from the press itself. Each arm runs nearly straight and puts out side needles at about sixty degrees, shorter further along, like frost ferns on a window, with a faint haze and the odd glint. Arms stop at other crystals. | Window frost, dendrites |
| **Lichen** | Tap, or drag to plant more | *Option: crust (dense, even), lobed (grows out in rounded lobes), speckled (loose, with many cups).* A slow, patchy growth creeps out from the press cell by cell, fast over paint and slowly over bare sand, so it follows what is drawn. It tints what it covers, leaning toward the colour underneath, and small cups dot its older parts. | Crustose lichen, Eden growth |

### Creatures: released with a stroke, they draw by themselves

They take a pigment and the colour and push rows like the brushes, but once let go they wander and draw on their own, so the picture keeps changing while you watch.

| Creature | Touch | What it does | Source |
| --- | --- | --- | --- |
| **Swarm** | Tap, or drag for more | *Option: few long-lived circles, some, or many short-lived small ones.* Releases slow drifting circles, barely visible. Where two overlap, a faint line joins their centres, and the lines build up into a web. The circles linger over drawn marks, take a little of their colour, and gather around what the sea left. Picking up, each circle carries the colour it lingered over into its web. | *Process* series, Casey Reas |
| **Slime mould** | Tap, or drag to spread them | *Option: veins (few, long reach, sparse), net, mesh (many, short reach, fine).* Hundreds of tiny agents run outward, then each sniffs ahead, left and right, turns toward the strongest scent, steps and leaves scent behind. The scent spreads and fades, and they treat paint as food, so they draw vein networks that reach out and link the marks around them. Each lays a faint trace, so the busiest veins build up. They live about fifteen seconds. | Physarum (Jeff Jones; Sage Jenson) |
| **Ants** | Tap to make a nest | *Option: few, some, many.* Ants set out from a nest at the press, wandering and sniffing for paint, leaving faint footprints in the pigment. On paint an ant takes up its colour and carries it home in footprints of that colour, then goes back where it found it, so repeated trips wear trails from the marks to the nest, and the nest gathers the colours of everything around it. An ant that finds nothing turns home. They live about half a minute. | Ant foraging |
| **Rivulets** | Drag along a line, or tap | *Option: trickles (thin, wandering, short), runs, heavy (wide, fast, long).* Drips run down the shore toward the sea, meandering, faster over paint and wet sand and slowing as bare sand drinks them. Each picks up the paint it crosses and drags it down in a streak, wetting the sand; drips that meet join, and one that runs out leaves a bead. | Paint runs, drips on a wall |

### Movers: they work with what is there

They take no pigment (the pigments dim while one is chosen). Four move paint while you touch; six remake it when you lift. Most show their reach as a faint dotted circle while you hold.

| Tool | Touch | Option | What it does |
| --- | --- | --- | --- |
| **Smear** | Drag | Wet, dry | Your finger drags the paint along. Wet smears further and wets the sand so it bleeds; dry smears less and stays sharp. |
| **Swirl** | Press and hold, or circle | Vortex, pair, spiral | Twists the paint around your finger, faster the longer you hold. Circling sets the direction. A pair is two vortices turning against each other; a spiral also draws the paint inward. |
| **Comb** | Drag | Fine, medium, coarse tines | Pulls everything into combed, wavy bands, as in paper marbling. |
| **Ripple** | Tap, or hold | Fine, medium, long waves | Rings of wavy distortion spread from your finger, like a stone dropped into the picture, and keep spreading for a moment after you lift. |
| **Sort** | Drag across marks | Light, hue, gather | The colours under the brush sort themselves along the drag, by lightness or by hue, inside each run of paint (pixel sorting). Gather sorts by how much paint there is, so the paint slides to the end of the stroke. |
| **Halo** | Brush over marks | Three, six, ten rings | The edges of marks under the brush ring outward in their own colours, like contour lines around islands on a map. Resting at the end gives a few more rings. |
| **Mosaic** | Drag out a rectangle | Shuffle inside, from nearby, from anywhere | The rectangle splits into tiles, set from the middle outward. Each tile is cut from another patch of the picture, turned or mirrored, with a thin gap of bare sand around it: a mosaic made of your own picture. |
| **Crackle** | Drag a line, or tap | Few long cracks, branching, fine web | A crack runs along your line and branches out through the paint, curving, like dried glaze or mud; a tap cracks outward from a point. Cracks show only in paint and stop at bare sand and at other cracks. The paint on each side slides apart a little and turns, leaving thin lines of bare sand. The size sets how far the branches run. |
| **Mirror** | Press at the centre, drag to turn the axis | One axis, six-fold, eight-fold | On release the disc around the press is reflected across the axis, or folded into a kaleidoscope. Dotted lines show the axes while you drag. |
| **Clone** | Press on what to copy, drag to where it goes | Copy, trail, move | What was under the press is laid where you lift, with a soft edge, shown under your finger while you drag. Trail leaves fading copies along the way; Move lifts the original too. |
| **Bloom** | Tap, or drag | Soft, cauliflower, feathered | Drops of clean water on the paint, as in watercolour blooms. The water spreads in a ragged front, shining wet, then settles: the pigment inside is carried out and packed against the front, so each bloom dries pale in the middle inside a dense, frilled edge. Nothing is lost, only moved. On bare sand it only wets. Feathered sends out fingers and a few small drops around. |
| **Salt** | Tap, or drag | Fine, coarse, rock salt | A pinch of grains scattered over the paint, shown as glints. One after another over a few seconds, each grain draws the pigment around it away into a pale star with a feathery, denser edge, as salt does in wet watercolour. Dragging scatters as it goes. |

Halo is Echo's answer to what is already drawn. Echo makes new rings in your pigment; Halo makes rings from the marks that are there.

**Pigments:** five light ones (cream, glow, ember, rose, olive) and three dark ones (plum, slate, moss). The dark ones are muted dusk shades, so they sit in the same picture as the light ones instead of standing out. They are deep enough to cut into the light ones and still read on the sand. Four **gradient pigments** shift colour as the brush goes and back again: Dusk (glow, rose, plum), Sunset (cream, glow, ember), Shallows (cream, slate) and Lichen (glow, olive, moss). Each brush runs the gradient its own way: along Bristle's stroke and Roots, blob by blob in Wash, ring by ring in Echo, across Patchwork's rectangle, with age in Coral, release by release in Swarm and Drift, drop by drop in Ink drop.

The tray shows icons in four columns, drawn sharp at full resolution: the brushes, the creatures, the movers, the size, option, colour and push steps (the last two blank for movers), then the twelve pigments. On shorter screens the buttons shrink so the tray stays clear of the bar. The selected brush's name hangs under the tray without changing its width. Above the tools, a die picks a random tool, random settings for it and a random pigment, for finding combinations you would not try. Next to it a small button folds the tray down to one chip, the tool's icon with a corner of its pigment, so the whole shore is free to draw on; tapping the chip opens it again, and the game remembers which way it was left. On a landscape phone the groups sit side by side. Each stroke has its own seed, so the same gesture never quite repeats.

Where a brush shows up a moment after the finger (Halo and Sort act on lifting, grains, roots and swarm circles start faint), a faint dotted trail marks the stroke until the brush has made it there.

Simulated brushes and creatures (Coral, Swarm, Slime mould, Drift, Roots, Frost) have a fixed budget each, and the oldest growth settles first.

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

Old roots no longer block new ones after a tide.

### What it leaves

As the water turns and runs back, a **tideline** shows where it reached, uncovered by the retreating water point by point (after a high tide, along the top of the shore): a band of foam lace, plus things it carried. **The colour it took is what it leaves**: the foam and the things are tinted with colours the water passed over. What it leaves also follows the colour:

- **Shells:** small discs with rings, from warm colours.
- **Pebbles:** tightly packed circles, from dark colours.
- **Weed:** loose strands along the flow, from green colours.
- **Glass:** rare small pale glints that twinkle.

The more the tide took, the more things it leaves, up to six. The foam is paint, so it can be smeared and the next tide moves it. Things stay whole and can be moved: wind, the movers and the next tide shift them. A later tide takes about half of the things it reaches and carries the rest to its own edge.

## Between tides

Something happens every 20 to 40 seconds (for play-testing, `?evgap=` sets the gap and `?ev=gull,rogue` plays these events first), never the same thing twice in a row, and not just before a tide. The first time each one happens a line names it ("A gust of wind.").

| Event | What happens |
| --- | --- |
| **Wind** | A gust sweeps across the shore in a band and smears everything in it, a little, in its direction. Grains of sand fly with it, and things roll along. A strong gust often lifts a strip of the picture or two and drops a faded copy a little further on. A breath of wind crosses from one side to the other. |
| **Rain** | For about seven seconds drops fall. Each one wets the sand, pushes the paint into a small ring and lets it bleed. Soft hiss and drips. |
| **Crabs** | Two to four crabs run sideways across in short dashes. They leave dotted tracks tinted by what they cross, drag a little paint with them, and stop at marks now and then. Now and then one digs: the sand whirls and is thrown about. A crab that digs in paint carries a pinch of its colour and drops it at its next dig on bare sand. Tiny clicks. |
| **Gull** | A gull lands, near something the sea left if there is one, and its landing blows the paint outward. It walks about for ten to fifteen seconds leaving three-toed prints, light on bare sand and dark on paint. It pecks at a thing and usually picks it up and drags it a few seconds in a long streak of its colour. Then it takes off and its wings whirl the paint behind it. It calls when it lands, when it picks something up and when it leaves. |
| **Snail** | A snail follows the edge of a mark for about forty seconds, leaving a faint shining trail. |
| **Cloud** | A cloud's shadow passes over the shore. Warm paint glows under it, and the bed dims. |
| **Rogue wave** | Out of the tide's rhythm, one narrow tongue of water rushes far up the shore at one place, drags the paint up and back, and leaves a line of foam at its reach. |
| **Eddy** | A slow whirlpool, shown by faint foam spirals, turns a patch of the shore for about twenty seconds, drifting with the flow. Almost every other tide leaves one behind. |
| **Seaweed** | A tangle of seaweed rolls across with the wind along a curving path, smearing a long track and dropping bits of itself. |

Fish shadows move slowly in the sea at all times.

## Sound

The ambient bed is made from the picture. About once a second the game reads a coarse summary of the shore and of what you have recently drawn. That summary sets the levels and colour of a small fixed set of voices. The sound changes slowly, as the picture does, and it is never a sequencer. What you drew fades from the bed over a few minutes, and each tide halves it.

| Source | What you hear |
| --- | --- |
| The sea (always) | Surf in filtered noise, swelling and breathing. It draws back before a tide. |
| Light paint | A G drone that opens up, gaining upper partials, as the shore gets brighter. |
| Dark paint | A low D under the drone. |
| Warm against cool | The chord's voicing: brighter Gmaj9♯11 when the picture is warm, darker and closer to E minor when it is cool. |
| Bristle | A few slow held tones. The main direction of your strokes chooses the notes, which glide when it changes. |
| Wash | A soft pad, as loud as the amount of wash. |
| Echo | A soft bell from time to time. |
| Coral | Low wooden bubbling while it grows, sparser once it settles. |
| Swarm | Tiny glassy taps each time two circles meet. |
| Ink drop, Bloom | A soft drip as each drop lands. |
| Ants | A faint click when an ant finds paint. |
| Patchwork | A slow music-box figure from the last patchwork's cells. More cells give more steps. |

**Placement:** where you drew sets the pan, and height up the shore sets the register for the swarm's taps, the patchwork figure and the tide's notes.

**While you draw**, each brush and tool has its own quiet sound on the effects bus, as loud as the stroke is fast: a papery brush for Bristle, a wet brush for Wash, a soft whistle for Echo, paper for Patchwork, a low drag for Smear, a rising whirl for Swirl (it grows as you hold), gravel for Comb, a thin whistle for Halo, paper for Mosaic, a hiss for Drift, a low rustle for Roots, a wobbling tone for Ripple, which sounds while you hold. Coral bubbles faster while it grows; each patchwork cell and mosaic tile clicks faintly as it appears, Crackle clicks as it branches, and Sort, Mirror and Clone click when they act, and each grain of Salt ticks as it takes.

**The tide plays the picture.** As the wave front crosses the shore it sounds what it meets, like a music-box comb. The colour sets the timbre (light paint rings glass and bell, warm paint a flute, dark paint low wood), height sets the pitch on a G pentatonic scale, and coverage sets the loudness. A few notes a second at most. This is the one moment the image is played as a score. Afterwards there is a quiet of drips.

Following the [design system](../design-system/README.md), voices are wavetables and pre-rendered buffers, few of them, with one shared reverb.

## Look

- **Ground:** dark wet sand at dusk, near `--bg`, with a fine grain. The sea runs along the bottom edge in plum and night, with a cream foam edge and small waves breathing at it.
- **Pixel size:** twice the density of the fine level (a dither cell of 1 to 1.5 CSS px on most screens). This game alone goes under the design system's 2 CSS px floor, so thin lines, rings and patterns can be told apart and smears look like paint. There is no pixel-size setting.
- **Paint builds up.** How much paint lies in a cell sets its step from sand to colour, dithered. Thick light paint goes on to a warm highlight. Mixed paint is the average of its colours.
- **Alive things** (growing coral, swarm circles, things the sea left, visitors, the patchwork's rectangle) are drawn the same way, over the paint.
- **Colour limits.** Paint saturates at full coverage rather than turning brown. The tide keeps an overworked picture from turning into mush.

## Guidance

The intro shows kind, name, a description ("Draw on the shore with brushes that grow and tools that stir. The sea and the weather keep changing it."), Begin, and a How to play sheet in three lines: makers and movers, the tide and the visitors, no undo, the Wave button and Save. In play the message line says, once each:

- "Draw anywhere." on an empty shore.
- "Brushes keep growing after you lift." after the first stroke of Coral, Echo, Drift, Roots, Frost, Lichen or Slime mould.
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
- **Keeping anything.** Default: the shore is new on each visit; Save keeps a picture of a moment. Alternatives: a picture taken just before each tide, held in a short strip that fades too; on return, find what many tides have left.
- **Undo.** Default: none, since the game is about letting go. Alternative: an undo that works only until the next event or tide touches the stroke.
- **The tide's direction.** Default: always up from the bottom edge. Alternatives: from a different edge each time, or at an angle, so marks are moved in new directions.
- **How many tools.** Default: brushes, creatures and movers in one tray, pruned after play-testing (Lens and Flow were dropped as the least interesting). Alternatives: start with a few and open more as tides pass; a set chosen per visit.
- **Dark pigments.** Default: three muted dusk shades on the same dark ground. Alternative: a lighter, mid-tone wet sand, so both light and dark pigments show on bare sand.
- **The called tide.** Default: a high tide that clears the shore. Alternatives: the next tide of the cycle, so calling only brings it sooner; a long press for a high tide.
- **High tide.** Default: it takes everything at its height. Alternative: it wears the picture like the other tides, only harder, so dense marks can survive it.
- **Halo's place.** Default: a mover, and Echo makes rings only from your stroke. Alternatives: Echo's rings also wake echoes from the edges they reach, as Halo does but fainter; Halo as a maker that rings marks in the chosen pigment.
- **Mosaic's sources.** Default: tiles come from patches near the rectangle, preferring painted ones. Alternatives: only from inside the rectangle (a shuffle); from anywhere on the shore; a tile keeps its source's place but is turned (a rotated grid).
- **Size steps.** Default: three for makers (1x to 3x), four for movers (up to almost the whole short side). Alternatives: a fourth, huge step for makers; a two-finger pinch to set the size.
- **More options per tool.** Default: one option per tool plus colour and push for every brush, all kept wide for testing and to be pruned. Alternatives: a second own option where it earns it, as Drift has density and grain; fold colour and push into fewer, named presets.
- **Coral as a mover.** Default: Coral with *churns* and *only picked-up colour* works as a mover that draws. Alternative: a mover of its own (Fold), if it is the combination people reach for.
- **Gradient pigments.** Default: four, there and back along the stroke. Alternatives: a gradient set by speed or pressure instead of distance; pick any two pigments to blend.
- **Tray.** Default: three columns at the left edge, which fold to one chip. Alternatives: a mirrored tray for the left-handed; fold it on its own while a stroke is drawn.
- **Play-test first.** Whether the brushes feel like one shore, whether the movers are fun, whether the events and the tide feel like gifts or losses, and how it runs on a phone.

## Next step ideas (for review)

- **Moon phase:** the real moon sets how high the tides reach today.
- **More visitors:** a heron that stands still for a while; jellyfish stranded by a tide that glow faintly; birds that land on things the sea left.
- **Bioluminescence:** at night the tide's foam and the glow pigment light up in the water.
- **Duet with the sea:** brushes that answer what the last tide left, such as coral that grows only on things the sea left.
