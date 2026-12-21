# Origami

**Status: prototype.** Working title: Origami (alternatives: Fold, Kami). Id `origami`. Crease was dropped because a Steam game already has it; check any name before settling.

**Kind: Puzzles.** *Fold a sheet of paper until its outline matches the shape.*

A flat, two-sided sheet lies on a dark ground. A faint target outline sits beside it, or under it. You pick up a corner or an edge and fold it over wherever you like, until what's left matches the target. Puzzles are solved by thinking about where the folds go, and a new one is always a moment away.

## Pillars

- **Folding is the move.** Where the fold goes and which way it turns. The paper follows your finger and feels like paper.
- **Always solvable.** Puzzles are made by folding a sheet and keeping the result, so a solution exists by construction.
- **Forgiving of hands.** A tolerance means a steady hand isn't the skill. A close fold counts.
- **Mistakes are free.** Undo is unlimited and instant. No timer, no score, no fold count to beat.
- **Paper you can read.** Layers, front and back, and the shadow under a flap show at a glance.
- **Infinite, but not shapeless.** Generated shapes are folds of a square; curated ones resemble something.

## How to play

1. **Touch the sheet** at a corner, an edge or anywhere on it, and drag. The crease runs halfway between where you touched and where your finger is now (the line a paper fold would make if you lifted that spot and set it down there). The part of the paper that your finger holds swings over live, and the other part stays.
2. **Let go** to fix the fold. Move back to the start before letting go and nothing happens.
3. **Match the outline.** When the folded sheet fills the target closely enough, the paper rustles, rings and settles, and the target glows through it.

Undo, flatten (start the sheet over, itself undoable), Hint and a new sheet are in the top bar; after a solve, Try again and Another sit at the bottom. A quick double tap undoes. Undo and flatten play the folds backwards, each flap swinging open in turn. Touch and mouse work the same way; Z undoes and R flattens.

**First visit:** one guided puzzle instead of warm-ups. A house in three folds (bottom half up, then both top corners down). Each fold shows a dashed crease, an arrow and a ghost finger carrying the dot over; the crease snaps to the line, and a fold anywhere else springs back. Once it's solved (or skipped with a new sheet) it never comes back.

## Mechanics

### The sheet

- A stack of flat pieces. Each has a polygon and a face (front or back). A fresh sheet is one square, front up.
- Front is warm cream, back is ember, so a flipped flap is plain to see, and a target can ask for a pattern of the two (later puzzles).
- Shades darken a little with every layer of paper under a point, dithered in steps, so layers can be counted by eye.

### Folding

- A fold works on **the whole stack at once**: every piece on the held side of the crease is mirrored across it, turned over, and laid on top. There are no partial folds of a few layers and no pocket or reverse folds. This keeps every state a simple stack of polygons and keeps the puzzle about where the line goes.
- **The crease is the perpendicular bisector** of the touched point and the finger. It can lie anywhere, at any angle, as long as it splits the sheet into two non-empty sides.
- **No magnets in a free fold.** The crease goes exactly where the finger puts it; only the touched point snaps to a nearby corner or edge midpoint, so a fold can start from an exact spot. Lines that snap would pull a fold where the player didn't mean it.
- **A guide line snaps.** In the guided puzzle and with Hint on, the guide is a row of bright round dots (unlike the orange dashes of the target), and the crease snaps to it (drawn solid with ticks) when the held side matches it.
- Folding is live: the flap follows the finger by squashing toward the crease and widening on the other side, its colour switching at the midpoint, with a shadow that shortens as it comes down. On release it settles.

### Judging

- Solved when the folded outline covers the target to within a tolerance: the overlap of the two outlines divided by their combined area, at least 90%, also trying the shape nudged a few hundredths of the sheet each way, so a fold slightly off or a little shifted still counts. Compared on a raster after each fold; the order of folds doesn't matter, only the outline.
- The target patch fills with light as the match rises, so you see how close you are. The percentage is shown only on solving.
- For a pattern target, the visible faces must also match, where the target is back-coloured, a flap must be showing its back.
- Any solution counts. A generated puzzle says how many folds made it ("a 4 fold shape") as the expected count, never as a limit.

### Puzzles

- **Generated:** start from a square, make N random folds, keep the outline (and faces). N climbs with each solved puzzle: starting at 2 after the guided puzzle, up to 6. Three or four is the usual size. Folds run through corners and edge midpoints, so a solution is reachable by a normal hand. Shapes that come out too small to see, or too close to the plain sheet, are redrawn.
- **Curated (later):** a short list of flat shapes with a name revealed once solved, like Nonogram's pictures. Candidates are under next steps.
- Sheet shapes: a square at first. A 1:2 rectangle and a right triangle later.
- The prototype has the guided house, then generated shapes. Fold count is 2 + 0.5 per solved puzzle, sometimes one more, up to 6.
- **Par and accuracy.** A counter under the bar shows folds made / folds the shape was made with. Solving still accepts anything under the tolerance, then shows folds, expected folds and the match as a percentage (100 only when exact). "Solved exactly, in the expected folds" marks a clean result. For perfectionists, **Try again** restarts the same shape on a fresh sheet and keeps the best folds and best match for that shape this visit; Undo also works after a solve.
- **Hint.** A toggle labelled Hint. While on, it shows the next of the shape's own folds as in the guided puzzle (dashed crease, arrow, ghost finger), and the crease snaps to it. It only works from a flat sheet or along the hinted folds: after a fold of your own it goes quiet and says to undo back; pressing it off the path says to undo or flatten first. A free fold is still allowed while it's on. Hints aren't counted.
- The generator folds along lines through two corners or edge midpoints, mostly folding the smaller side, and redraws shapes that barely change, are too small, or leave the view.

## Look

- (As built) The paper is drawn at the dither grid into two small canvases (colour with shadows, and layer count), which the ground shader dithers with a few visible steps; edges, crease, target outline and the touched point are sharp, on a canvas above. Each layer's edges are wiped by the layers above it, so only visible edges show.
- A dithered dark ground with fog, as elsewhere. The paper is a **dithered fill** with a **sharp** hairline edge. Layers are separate tones with a soft cast shadow.
- The target is a sharp dashed outline over a faintly lighter patch. The crease, its tick and the touched point are sharp overlays.
- Solved: the outline brightens, the ground ripples once, and the paper rests. Another is one tap.

## Sound

- Paper is filtered noise: a soft rustle as a flap moves, with its pitch following the speed, and a dull pat as it lands. The pat carries one note of the key, higher for fewer layers and lower for more.
- A tick when the crease snaps to a guide, and a short chord on solving. A quiet ambient bed.

## Devices

Tablets and phones. The crease follows a finger from the side so the line stays visible; the held point is drawn as a small sharp dot above the fingertip on touch. The sheet and target are both on screen: side by side in landscape, stacked in portrait. Pointer Events; keys optional (Z undo, R reset).

## Saves

Whether the guided puzzle is done, and the level (how many folds shapes have grown to). Best results per shape are for the visit only.

## Open questions

- **The gesture.** Chosen: grab a point and drag it to where it should land, which is how paper behaves and gives a live fold. The alternative is to draw a line across the sheet and tap the side to fold, which is easier to aim but fiddlier to do.
- **How big is the tolerance?** Chosen: 90% overlap with a small nudge allowed. Too loose and the target is meaningless; too tight and the player fights the screen. Needs playtesting on a phone and a tablet. The alternative to a looser match is gentle magnets to the shape's own creases only.
- **Hints from a stray sheet.** Chosen: hints only from a flat sheet or along the hinted folds. The alternative is searching for a new route from wherever the sheet is.
- **Guided puzzle.** Chosen: one fixed house. Could instead be a short series, or offered again from the settings.
- **Whole stack or single layers?** Chosen: whole stack. Folding some layers is more origami-like, and also much harder to build and to read.
- **Can the target be turned or mirrored?** Chosen: no, fixed. Matching up to rotation is kinder, but needs a shape comparison and weakens the "put this flap there" reading.
- **Where is the target?** Under the sheet as a faint patch (hard to ignore, easy to match) or beside it (cleaner). To try both.
- **Hints.** Built as a toggle, uncounted. Open: whether to count or limit them.
- **Save more?** The curated shapes found, or bests per shape.
- **Generator quality.** Random folds make odd, shapeless outlines. A rule that prefers symmetry or a recognisable result may be needed.

## Next step ideas (for review)

- **Named shapes:** a small set of authored fold sequences that end in something recognisable (a kite, a house, a boat or hat, an arrow, a fox head, a tulip), with the name shown on solving.
- **Patterned paper:** targets that ask for the back showing in places, as flat colour blocks.
- **Cut and unfold:** fold a few times, snip one corner or edge, unfold: the cut-out pattern is the target.
- **Paper types:** a rectangle or triangle sheet, or a sheet with a pattern printed on it.
