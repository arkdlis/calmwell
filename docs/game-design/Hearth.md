# Calmwell Hearth: as built in prototype 8 (2026-12-19), imported into the repo

An endless fireplace you can play with. No goal, score or end.

## Decisions from Arek (after prototype 1)
- The fire was exaggerated, alarming rather than cosy: keep it a fire you would want in your house.
- No direct Christmas references. The garland and wreath are gone.

Prototype 2 answers this with lower, slower flames that sit on the middle of the logs and stay well under the arch, even when fed and blown on; weaker gusts, fewer sparks, less bloom and softer snaps.

After prototype 2:
- The fire and the logs are good: keep them.
- Calmwell graphics are usually more abstract and simple. He asked for another try at the surroundings and the things to burn, switchable with the existing look.

After prototype 3:
- Likes the plain room, the reflection in particular.
- Suggested that switchable themes could be a feature, and asked Claude to come up with three more.

After prototype 4:
- The theme picker should be a dropdown.
- Arch: move the arch higher, and smooth the rims of the arches.
- Clean up the haze that looked like an even grid of purplish pixels on black.

Prototype 5:
- The picker is a dropdown under a button in the bar that shows the current place.
- Arch sits higher on the screen, so the floor shows more of the mirrored ring. The room is averaged over four samples per cell, and the rims alone are blurred in the final pass; everything else keeps its hard cells.
- The grid was a bug: the faint back layer of flame and the smoke stamped single dithered cells wherever there was no heat. Flames now need heat and fade in from nothing (`steps`), smoke is a smooth veil, and dark tones are dithered in steps four times finer than the rest (`qz`).

After prototype 5:
- Arch: candles belong on the floor, with reflections; the fire's reflection on the floor should be as good as in the other themes.
- Shore: the lamps need reflections.
- Rain and Woods: no candles at all.
- Open-air themes: the fire should have visible smoke.

Prototype 6:
- Arch has three plain candles standing on the floor in the gaps between the things. Its floor catches a pool of firelight and mirrors the flames themselves.
- Candles and lamps in Arch and Shore are mirrored with their flames, and their light is drawn out along the water.
- Rain and Woods have only the fire (`lamps()`).
- Shore, Rain and Woods have one column of smoke (`smoke` in the scene shader): lit by the fire low down, cooling to plum, widening and curling. It leans slowly on its own and follows your breath (`lean`). In Rain it passes behind the roof and shows again above it.

After prototype 6, both about Arch:
- The reflections were doubled.
- The arches should be even in thickness and in the gaps between them.

Prototype 7:
- Arch's floor follows each mirrored ray back through the baked room in small steps, so every thing is met once at its real depth. (It used to guess at three fixed depths, which caught the rims twice, and kept an older blurred fire reflection and a helper light under the sharp one.)
- The arch is one flat wall with three concentric rings of equal width and spacing, lit by the fire's strength. The earlier stepped rims were real depth, so perspective made them uneven.

After prototype 7:
- Too much background noise, and the crackles sounded like several playing at once.
- No instructions or hints on the intro: let the player discover the play.

Prototype 8:
- The background bed is about 10 dB quieter and no longer flutters; the sea, rain and leaves are lower too.
- Every crackle is a single snap (20 different ones, never the same twice running), without echo, at least 85 ms apart except for the deeper ones. Before, each sound held two to six snaps, came in bursts and went through the reverb.
- The intro shows only the kind, name, one line and Begin. The hints during play are gone too, with the message line.

## Places (from prototype 4)
A dropdown in the bar lists five places. The fire, anything burning, the play and the saved lamps carry over; the scene, the things to burn and the background sound change. The choice is saved; Arch is the default.

| Place | Scene | Things to burn (log, cone, letter, sprig, salt roles) | Sound |
| --- | --- | --- | --- |
| Stone | the brick and stone fireplace | log, pine cone, letter, herbs, pouch of salt | fire only |
| Arch | round arch over a mirror-dark floor | round log, seed, folded sheet, leaf, salt crystal | fire only |
| Shore | sandbar at sunset, sea arch, wide sun; a thin tide creeps round the fire and slides back | driftwood, painted float, paper boat, feather, block of salt | waves, in step with the tide |
| Rain | three rough stones as a shelter, hills, flooded slabs with ripples outside the roof | tied kindling, ball of string, paper parasol, reed, jar of salt | rain and drips |
| Woods | trunks in mist, a pale moon, moss and leaves, a pool in front, fireflies | birch log, acorn, rolled letter, fern, mushroom (colours the fire) | wind in leaves |

In code:
- `PLACES` holds each place's settings; `store.view` is its index.
- Shader variants are chosen by `#define PLACE n`; `PLAIN` is Arch and `OPEN` covers the three outdoor places. Each compiles the first time it is visited.
- Skies, water, ripples and rain are drawn per frame in the scene shader (`place` uniform). Water finds its reflections at a few set depths (`mz`), and mirrors the sky otherwise.
- To add a place: a `PLACES` entry, a branch in `map()` of each baking shader, a branch in `sky()` and the ground, lamp positions in `layout()`, and its name in both languages.

## Arch and Stone (from prototype 3)
Prototype 3 had a **View** button that switched between two rooms around the same fire:
- **Plain room (new):** one smooth wall with a round arch in three even rings that glow with the fire (stepped edges until prototype 6); a dark hollow behind the fire; a still floor that mirrors everything; three candles on that floor (floating lamps until prototype 5); a slow fog in rings leaving the fire, as in the starter. Nothing has a surface texture except the dither, the logs and the coals.
- **Plain things to burn:** a round log, a seed with one winding groove, a sheet folded once, a single leaf, a salt crystal. They burn, sound and behave like their counterparts.
- **Stone room:** prototype 2, unchanged.

The sections below describe the stone room where they mention stone, brick, mantel, candles, fire irons or the wood stack; everything else is shared.


Arek's brief: a relaxing endless hearth, as pretty and rich as possible, in the Calmwell dither and palette; high-fidelity elements such as sparks may be mixed in, with pixels and dither used for texture; subtle, playful ways to interact with the fire (blow with mouse or swipe, drag things in to burn). The rest below is Claude's proposal, to be judged on a device.

## Picture
- **Fire:** a small fluid simulation in the plane of the flames (144–176 cells wide). Its heat is drawn as seven flat colour steps that dissolve into each other through the 4×4 Bayer matrix. Fine noise erodes the edges into licks. Three sheets: a dim one behind, the main one, a few licks in front of the logs.
- **Room:** a 3D scene (signed distances) traced once per resize into textures: position, normal, material, ambient occlusion, and how much each of three fire lights reaches each pixel. Each frame lights it with the heat measured in the left, middle and right of the simulation, so light and shadows move with the flames at little cost.
- **Wood:** five pieces, the same in every place: two logs across the andirons' bars (the back one thicker), a round log and a split one leant over them into a tent, a thin branch on top. They are shorter than the opening, so their sawn ends show. Each is a little tapered and not quite round, with furrows along its own length and char that cracks into glowing squares; cut ends show rings and a charred rim. The tent matches the shape the flames are drawn to.
- **Dither cell:** the shared per-device grid, fine by default (about 400 rows along the screen's short side, whole screen pixels, never under 2 CSS px). The settings menu offers Pixel size S / M / L; the canvas is drawn at the real device pixel ratio, pixelated.
- **Smooth layer:** bloom, sparks, ash and dust are drawn at full resolution over the dither.
- **Ramps:** stone through plum and rose, wood and brick through ember and glow, the herb sprig through olive. Salted flames use plum and rose.
- **Layout:** opening, mantel and candles are proportioned to the screen. The wood stack and fire irons show on wide screens.

## Play
- **Blow:** swipe, or move the mouse. Air bends the flames, coals brighten where it passes, the fire swells afterwards.
- **Burn:** drag in a sprig of herbs, pine cone, log, letter or pouch of salt. Drop or toss it in, or hold it in the flames until it catches and wave it about. Let go elsewhere and it returns to its place. Each burns at its own pace with its own sparks or ash and its own phrase on Gmaj9#11. Another appears a few seconds later.
- **Salt** turns the whole fire plum and rose for a while.
- **Tap the logs** to stir up sparks. **Tap a candle** to light or snuff it, or light it with something burning. Candles are saved.
- The fire never goes out: it idles between low and steady, and rises when fed or blown on.
- After 7 s without input the bar and cursor fade. The screen stays awake where the browser allows it.
- No reduced-motion variant.

- **Where things lie:** each place sets its own spot, depth and tilt for the five things, so they look left there rather than shelved in a row: a log by the fire's flank, a leaf or feather on the water, the paper boat and feather bobbing gently, the mushroom growing from the moss. Arch has no folded sheet. Dragging, burning and the return after burning are unchanged. Spots are `at` in `PLACES`.

## Sound
- Bed: one noise loop read at three rates (rumble, flutter, breath), following the fire's strength.
- Crackles rendered once into twenty buffers, one snap each, played dry; larger snaps throw visible sparks.
- Bed, crackle and wind follow the Ambient volume; notes and thuds follow Effects.

## Open
- Which places to keep, and whether Arch should stay the default.
- The Polish name "Palenisko" is new. The kind is Experience, so Hearth is the last tile in Experiences (it is not in Featured).
- Not yet tried on a real phone or tablet: frame rate, loudness balance and feel. The simulation lowers its own precision when frames run slow.
- Needs WebGL2 with float render targets (EXT_color_buffer_float).

## Burn the thought
A **Burn** button in the bar opens a short form, adapted from the thought-diffusion exercise in the Other You app. It sits at the top of the screen so a phone keyboard leaves the fire visible, and closing it keeps what you wrote until you make the letter.

1. **The thought:** what is bothering you (required).
2. **The facts:** what happened, and what is only your reading of it (skippable).
3. **The traps:** eleven thinking traps (all or nothing, overgeneralising, mental filter, discounting the good, mind reading, fortune telling, catastrophising, emotional reasoning, personalising, should statements, labelling), each with a one-line description; tick any that fit (skippable). Then "Make the letter".

The letter is the existing letter, now only yours: it is not in any place until the form is done, then it appears (in Arch too) and a line says to drop it in the fire. When it catches, your words hang over the fire and dissolve as it burns, with the traps you named beneath them; as it finishes, one kind line appears (a prompt only, nothing to write). Burnt, the letter is gone until you write another thought. English and Polish.

Nothing is saved: the text lives only in the page, and a burnt letter is gone.

## Open (burn the thought)

- **One flow or steps you can skip?** Built as three steps with Back; only step 1 is required. A single page is the alternative.
- **The kind line** is one of three, picked at random ("Carry the kind thought with you.", "What would you say to a friend who thought this?", "Let it be smaller than it felt."). One fixed line, or a longer set, is still to decide.
- **Typing on a phone or tablet:** the form is at the top, 16 px type, one field at a time. Not yet tried on a real device (the on-screen keyboard overlays the page there).
- **The letter looks like any letter.** It could look sealed or written on.
- The traps and their Polish wording are first drafts.

## Next step ideas (for review)

- **Embers while away:** the fire cools while the page is closed and you find ash with a glow, which you blow back up. Uses the same elapsed-time idea as [Lull](Lull.md).
