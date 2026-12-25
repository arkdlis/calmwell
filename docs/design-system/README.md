# Calmwell design system

Calmwell is a collection of calm games and practices with a warm, retro look. These are the shared conventions: what most games do, not a rulebook. A game may depart from them when the idea needs it. The code is the source of truth, and each game's own design is in [`docs/game-design/`](../game-design/).

| Shared code | What's in it |
| --- | --- |
| [`calmwell.css`](../../src/shared/calmwell.css) | Colour tokens, font, buttons, back link, sliders, settings menu. Every page loads it. |
| [`room.css`](../../src/shared/room.css) | The game shell: full-screen canvas, top bar, intro, message line, How to play sheet. |
| [`calmwell.js`](../../src/shared/calmwell.js) | Saves, settings, i18n, audio helpers, settings menu. The API is documented in its header. |

## Games

Featured games first, in launcher order, then the rest.

| Game | Kind | What it is |
| --- | --- | --- |
| Breath | Practice | Guided breathing at a steady pace, plus quiet timed sits. |
| Lull | Unwind | A small light creature to play with: tap, drag, flick and hold (and tap a rhythm it sings back), and it answers by how it feels; it tires, rests, sleeps at night, makes wishes, and grows a water garden with you over days (prototype). |
| Loom | Music | Weave a song from five instruments around a fire. |
| Tide | Unwind | Draw on a shore at dusk with generative brushes; the tide, the weather and visitors keep changing the picture (prototype). |
| Shore | Journey | Walk a bare island at sunset and find hidden glyphs by ear (prototype). |
| Arcane | Music | A card game played to music: tarot cards are chords, laid in time with the band to build tension and bring it home (prototype). |
| Umbra | Journey | Link stars of one kind over a night desert to light it up. |
| Grove | Puzzles | Send swarms of seeds between drifting islands and win back the land. |
| Nonogram | Puzzles | Fill squares to reveal a picture, using the numbers as clues. |
| Sweeper | Puzzles | Minesweeper without the explosions. |
| Ripples | Music | A rhythm echo game. |
| Mandala | Unwind | A looping instrument: what you play comes back around and slowly fades. |
| Duets | Music | Drum along with a partner who listens. |
| Resonance | Music | Find a note by ear while the sand on a plate draws its pattern. |
| Neumes | Music | Work out how each instrument of an unknown music writes its part (chimes, flute, pipes, drum, wood, gong) from examples, then combine the scripts in knots (prototype). |
| Hum | Journey | Steer an airship along an endless valley and call out, by voice or by button, to wake its mills, bells, lanterns and flowers (prototype). |
| Chains | Puzzles | Drag across touching orbs of one colour to clear them. |
| Threads | Puzzles | Connect pairs of lights and cover every square. |
| Origami | Puzzles | Fold a two-sided sheet of paper until its outline fills a dashed shape (prototype). |
| Breakout | Unwind | An endless, unhurried brick breaker. |
| Shoal | Journey | Sail a small boat between endless islets at dusk, over a mirror sea (prototype). |
| Shire | Journey | A winter night's tale: walk home through a darkening village, then light the shrines in the woods, the meadow and the barrows past the carolers (prototype). |
| Hearth | Unwind | An endless fireplace to blow on, feed and stir, in five settings (prototype). |
| Soar | Journey | Glide over a canyon at dusk and thread the old stone arches. |

## Start a new game

No build step: a game is one `src/<id>/index.html` with inline CSS and JS (split into local scripts if it grows large, as Loom does). Where parts are meant to be reused, they can be ES modules instead: Hum's pitch engine (`src/hum/engine/`) has no page code in it, so the game and its lab (`src/hum/lab/`) share it.

1. **Copy the closest game.** [`sweeper`](../../src/sweeper/index.html) or [`threads`](../../src/threads/index.html) for a flat board, [`soar`](../../src/soar/index.html) or [`umbra`](../../src/umbra/index.html) for a 3D scene. Keep the shell: the font link, the three shared files, `<body data-game="<id>">`, `#hud`, `#intro`, `#line`, `#nogl`, and the `Hap` (haptics) object, which each page carries itself.
2. **Wire the shared parts:** `Calmwell.i18n`, `Calmwell.load` / `save`, `Calmwell.menu(gear, {app: '<id>', hap: Hap})` (a 3D game adds `pixel: '<level>', onPixel: resize`), `Calmwell.grid(level)` for the dither cell, `Calmwell.homeTitle(brand)`, `Calmwell.line(lineEl)` for messages (`{html: true}` for lines with markup the game wrote itself), and `Calmwell.panel` if there is a How to play sheet. Begin adds `gone` to `#intro` and `on` to `#hud`.
3. **Name it** in `COMMON` in `calmwell.js`: `game.<id>.name`, `.kind` and `.desc`, in English and Polish. Kinds so far: Practice, Journey, Unwind, Music, Puzzles. The launcher category follows the kind (Practice sits in Unwind). Journeys are places you travel through; Unwind has nothing to solve or finish. Categories are kept even, six games each.
4. **Add it to the launcher** (`src/index.html`): its id in its kind's category in `CATS` (and in Featured if it's curated), an entry in `GAMES` (`id`, preview number `m`, `zoom` for scene-like previews, `path`), a tile icon in `GLYPH[m]`, and a preview shader `m<m>()` with its branch in `motif()`.
5. **Write its design doc** in `docs/game-design/<Game>.md` and add it to the table above.

Preview with `mise run serve`. Pushing to `main` deploys `src/` to GitHub Pages.

## Feel

- Quiet and unhurried, good to look at and listen to for a long time.
- Sound and picture are the reward for each action.
- Mistakes are gentle and play goes on. Rounds lead into the next one.
- Where a genre relies on luck, prefer boards that logic can solve.
- Atmosphere sits behind information: what the player needs stays readable.

## Voice

- Plain, short, second person. Use the real names of things: tile, brick, row, ball.
- Copy makes sense to someone who knows nothing about the project's history.
- Feedback says what happened ("Puzzle solved.", "In tune."), not how the player feels.
- Sentence case with periods; CSS sets titles and buttons in capitals.
- All text goes through `Calmwell.i18n`, in English and Polish. Polish runs longer, so check narrow bars.

**Vibe words.** A metaphor stays when the player can guess it from context or learns something from it: Kindle, Keep, Grow, Fresh, the spark and the empty loom, Loom's sound and pace names. Otherwise say what it does. Don't carry brainstorming language into the game ("The phases closed.", "Nicely woven.").

**Messages** (the line at the bottom). A message earns its place only if it:

- teaches a rule or control, at the moment it first matters;
- explains a wait, or a change the player can't see;
- warns of something they may not be looking at;
- marks a real achievement, or closes a round.

If the screen or a button already shows it (a muted icon, a filled dot, a new board), say nothing. One wording per message: no random variants.

**Polish** is written as Polish, not translated word for word. Read it without the English beside it.

- Say it the way a player would: "Teraz ty przesuwasz wzór", not "Przesuń się" (which means "move out of the way").
- Never "gra gra". The program is "komputer".
- No gendered forms about the player ("Rytm utrzymany.", not "Utrzymałeś rytm.").
- Keep the English loanword where Polish players use it: Jam, slot, groove, pad.
- One word per thing across a game, matching its name (Grove's "zagajnik", never also "gaj").

| English | Polish |
| --- | --- |
| Tap | Stuknij |
| Timing (correction) | Synchronizacja |
| call (Duets) | zawołanie |
| next bar | od następnego taktu (not "jedynka") |
| brick layout (Breakout) | układ (wzór is a pattern to copy or match) |
| Journey · Journeys | Podróż · Podróże |
| Unwind | Wytchnienie |
| Fresh · Keep · Kindle | Od nowa · Zachowaj · Rozpal |
| Loom | Krosno |

## Look

**Ordered dither is the core of the identity.** The scene is a WebGL2 shader drawn on a coarse pixel grid with a 4×4 Bayer matrix, about 28 levels per channel, faint grain and a vignette. Reveals and transitions dissolve through the same dither. The usual ground is a slow, warped fog of `night`, `ember` and `glow` over near-black. Dark only.

**Dither for texture, sharp for UI.** The dithered, low-res scene is the ground and the texture: fog, fills, materials, glows. Everything that reads as interface is drawn sharp at full resolution on top (DOM, SVG or a second canvas): text, icons, borders and rims, selection rings, connecting lines, clue numbers, notes. A map node, for example, is a dithered disc with its glow in the scene, and a sharp rim, sign and label over it.

**The pixel grid is set per device, not per window.** Its cells are sized so a level gives about the same number of rows along the screen's short side on any device: **coarse** about 260, **medium** about 320, **fine** about 400. Cells are whole screen pixels and never under 2 CSS px, so on phones the levels meet at 2 px. Rotating the screen or a browser toolbar doesn't change it. The level is part of a page's art: the launcher and the 2D games use fine; the 3D games pick their own and offer **Pixel size S / M / L** (fine, medium, coarse) in the settings menu, remembered per game. `?pixel=coarse|medium|fine` (or `s|m|l`) in the URL overrides it on any page, for testing. `Calmwell.grid()` gives the cell.

**3D scenes** (Soar, Umbra, Shore, Shoal, Shire) render the world into the grid and map its brightness through a palette ramp (night, plum or ember, glow, cream; Shore has a pair of ramps for each island archetype, plus fixed ember and violet ramps for glyphs and fire; Shire leaves the warm palette for sepia, olive and frost, with candlelight the only warm colour) with fewer, more visible dither steps. Medium suits the low-poly, untextured worlds of Shore, Soar and Shire, where the dots read as painterly and hide the geometry (coarse is too crude); fine suits Shoal's water and Umbra's sky. The shell around them is the same.

The launcher logo is the mark: the same fog gathered into a round, slowly breathing field on a dark ground. It lives in the shader in `src/index.html`.

### Colour

CSS variables, from `calmwell.css`:

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#17120e` | Page ground; text on pressed buttons |
| `--night` | `#1b0f18` | Dark plum of the fog. Not for text |
| `--ember` | `#cc4f21` | Main hue of the fog. Not for body text |
| `--glow` | `#eda85c` | Light in the fog, highlights |
| `--ink` | `#d9ccb0` | Text, pressed buttons |
| `--muted` | `#b8a888` | Secondary text |
| `--rule` | `#8a795c` | Tertiary text, strong borders |
| `--edge` | `#8a795c55` | Quiet borders: buttons, panels |
| `--panel` | `#17120ef2` | Menus and sheets over the scene |

Where a game needs several kinds of thing (orbs, threads, drums), it takes them from these hues, defined in the page's JS rather than as CSS variables: `ember`, `glow`, cream `#e8dcc0`, rose `#c97b6b`, plum `#8a4f6e`, olive `#857f45`. Duets and Loom lighten plum to `#a8627f` and olive to `#9a9350`, and Threads pushes its hues further apart. Warm white `#ffedc7` is the brightest highlight.

Stay within this family. Tell kinds apart by texture, shape and lightness together, not hue alone, and don't let one stand out much brighter than the rest.

### Type and controls

IBM Plex Sans Light (`--font`), in widely spaced capitals for titles and controls. Square corners, hairline borders, pressed buttons invert. One `.primary` button per screen (Begin, Enter, Another). Take sizes from the shared classes (`h1`, `.kind`, `.desc`, `.how`, `.count`, `.panel`) instead of restating them.

## Screens

- **Launcher:** logo intro, then a line of categories (Featured, Journeys, Unwind, Music, Puzzles) and the tile row of the current one, over a living preview, with kind, name, description and Enter. Browsing runs through all categories as one loop; from Featured the kind links to the game's own category. It remembers the last game and category. A die in the top bar picks any other game, shows it for a moment and enters it; browsing on calls it off.
- **Game intro:** kind, name, description, Begin, and saved stats if there are any. Rules go in a How to play sheet; very short ones can sit inline. A game with many parts on screen can make it a few still screens with Back and Next, each drawing the part it explains, read once before the first play (Arcane). Over a busy scene, darken the scene behind the text so it reads. A game that is played by ear (Shore, Shire, Neumes) adds a quiet "Headphones recommended" line under the buttons (`.hint`, shared string `headphones`).
- **Top bar:** back to the launcher, game title (returns to the game's intro), counters, a few game buttons, settings. Back and settings show on the intro too.
- **Settings menu** (shared): fullscreen (where the browser allows it; not on iPhone), haptics, sound, effects and ambient volume, language, pixel size (3D games), reset progress. Don't duplicate these in the bar.
- **Play area** centred and fitted between the bar and a short message line at the bottom. Fit, don't scroll.
- **Message line** (`Calmwell.line`): full for 4 s, dimmed for 4 s, then gone. Only a goal or turn state stays until it no longer applies (the game passes `keep`). A game played with the hands over the lower screen (Lull) moves the line to the top, under the bar.
- **Popups and menus:** a tap outside closes one, and so does pressing the button that opened it, where the popup leaves it uncovered.

Breath is a practice rather than a game and has its own layout, using only `calmwell.css`.

## Sound

- All synthesized: soft sines and gentle harmonics with a noise-built reverb, usually tuned to Gmaj9#11 (G B D F# A C#). Music-centred games have their own harmony.
- A quiet bed of wind and hum (`audio.ambience`) sits well under the effects.
- Rough levels: frequent notes .035 to .05, single actions .05 to .06, accents and taps .07.
- Start audio from a tap. Create it with `audio.context()`, route through `audio.master()` and its `.ambient` and `.effects` buses, so mute and volumes work.

**Keep it cheap.** Phones run out of audio processing time quickly, and an overrun sounds like a bit crusher.

- Play harmonics through `audio.partials` (one wavetable oscillator), not a sine per partial.
- Avoid large stacks of always-running oscillators.
- Render rich notes that repeat into buffers once (`OfflineAudioContext`).
- Drive slow LFOs at k-rate (`audio.krate`). One shared reverb, about 3 to 4 s.
- Listen on a phone before calling it done.

## Devices

- **Tablets are the main target.** Phones (Android Chrome) must be playable and look good, but may leave out a mode that doesn't suit a small screen. Desktop should work well too.
- Pointer Events for all input, comfortable touch targets, no hover-only features. Mouse and keys are extras. A first-person game captures the mouse pointer on a click, and Esc or a right click frees it.
- Holding (about 360 ms) can be a second action, with a visible button as the alternative.
- No page zooms: pinch and double tap are off everywhere (shared CSS and JS), so text and targets must be big enough as they are.
- Respect safe areas and block browser gestures over the play area.
- Render the scene at the dither grid, not at full resolution, then enlarge it onto a WebGL canvas at the real device pixel ratio with `image-rendering: pixelated`, so every cell covers whole screen pixels. Sharp overlays may cap the ratio at 2.
- Check tablets in both orientations, then narrow (360 px) and short (landscape) phone screens. Resize and rotation keep the player's state.
- Pause and silence when the page is hidden.
- Haptics are subtle and follow the shared setting.
- Respect reduced motion.

## Saves

`Calmwell.load(id, defaults)` and `Calmwell.save(id, data)`, stored under `calmwell:<id>`. Keep records light. The menu's Reset progress clears only `calmwell:<id>`, so a game with more keys passes its own `reset` to `Calmwell.menu`.

Lull is the exception that keeps a creature between visits (its energy, feeling, discoveries, bond and garden). A game may save nothing at all: it leaves `app` out of `Calmwell.menu`, so there is no Reset progress, and shows no stats on its intro.

## Changing these conventions

Feedback applies to the thing it was given about. It becomes a general convention here only if the owner says so.
