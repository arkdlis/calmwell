# Backlog

Goal: just enough polish to publish on GitHub Pages and share with friends. Not perfect, just fun. Work for later; items are roughly in suggested order.

## 1. Structure & hosting
- [x] **Organize file structure.** Decide on layout (e.g. `index.html` at the publish root, apps in `apps/<name>/index.html`, shared `assets/` for CSS/JS). Keep it no-build, plain static files.
- [x] **Localhost preview.** Add a `mise.toml` pinning Node and a `serve` task running `npx serve` on the publish root (`mise run serve`). Document it in the README. Needed anyway once shared files are loaded via relative paths (ES modules/fetch don't work on `file://`).
- [x] **Deploy to GitHub Pages.** (workflow added; enable Pages source = GitHub Actions, then verify and add the live URL to the README.) Enable Pages (GitHub Actions or branch/folder), check relative links work under the `/calmwell/` subpath, add the live URL to the README. Do last.

## 2. Launcher & navigation
- [x] **Single launcher** (`index.html`) linking every app; verify all 9 apps are listed with correct links.
- [x] **Back-to-launcher button** in every app, same position and style.

## 3. Shared code (enables most items below)
- [x] Extract a small shared CSS (tokens, buttons, header) and shared JS (audio, storage, i18n, settings) used by all pages.
  Done in `src/shared/`: `calmwell.css` (palette tokens, base, buttons, back link; every page), `room.css` (HUD, intro, title; the 8 canvas games), `calmwell.js` (`Calmwell.load/save/reset/resetAll`, shared `settings` {volume, muted, hap, lang} with `set`/`on`, `i18n`, `audio.master`/`audio.reverb`, `muteButton`/`hapButton`). Saves now live under `calmwell:<app>` (old keys migrate on first load). Mute and haptics are global settings now, and every page's master bus follows the launcher's volume slider. Page CSS that differed from the shared rules stays inline as overrides (input for item 5). Haptics stay per game (throttling differs).

## 4. Settings & state
- [x] **Reset saved data.** Launcher has "Reset saved progress" (all). Each app with a save has a small two-tap "Reset progress" under its intro stats (`Calmwell.resetButton`: clears `calmwell:<app>` and reloads). Ripples keeps its own reset, which spares timing calibration. Mandala saves nothing.
- [x] **Common sound settings.** `volume` split into `ambient` and `effects` (old value migrates to both); launcher settings has the two sliders. `Calmwell.audio.master()` exposes `.ambient` and `.effects` buses; Breath uses `Calmwell.audio.level()` before its session fade and reverb.
- [x] **Normalize sound.** Wind + hum now come from one `Calmwell.audio.ambience()` at the Chain/Threads level (wind .05, hum .006/.004 before the .7 dry) into the ambient bus, with no reverb send. Was: Sweeper/Breakout 1.5x louder (.075, .009/.006), Mandala/Ripples/Resonance about half (.022–.024, .0035/.0022). Effects brought to Chain's range: Sweeper reveal .1→.06, cascade .085→.06, mine .12→.08; Breakout hit .07→.05, chain .06→.05, run .075→.06, paddle .085→.07; Nonogram fill .06/.042→.05/.038; Nonogram/Sweeper tick .20→.13; Threads cut .1→.07. Breath (own drone/bell mix, ~18 dB under bells) and the launcher hum only got routed, not re-levelled. Mandala/Ripples chant and drums left for the per-game feedback below.

## 5. Visual consistency
- [x] **UI audit & alignment.** Compare buttons, headers, fonts, spacing, colors, modals across apps; pick the dominant style and align outliers.
  Shared now: square-cornered buttons (back link too) with `:active`/`:disabled`, a `.primary` CTA (Begin, Enter, Another), one hairline range slider (Breath's native and Ripples' glow thumb aligned), `--panel` token for sheets/panels (one `--edge` border). Room HUD: `#brand` pushes the rest right, `.count` for HUD counters, one `#line`, one mobile rule set (brand hides at 440px everywhere). Page CSS uses tokens instead of hex. Left as is: copy differences (intro sub-titles, HUD numbers vs app titles; see section 6 and games feedback).
- [x] **Redesign orbs in Chain and Threads.** Current colors clash with the rest of the design; patterns on orbs and links are cheesy polka dots, strips and icons. Use the shared palette more interesting patterns, softer glow.
  Both use six warm hues (ember, cream, rose, glow, plum, ash; L* ~40–87) and a Bayer-dither texture per kind instead of icons/stripes/beads: solid, grain (fine checker), dusk (lower half dissolves; on threads a shaded core). Close-lightness hues never share a texture. Orbs shade in four dithered tones; halos are dithered and tighter. Chain keeps a mark only on blooms. Frost stays icy blue.
- [x] The wave effect in Breath is too clean - it is pixelated but it's missing that cool dither effect that is key to Calmwell identity. It looks like from different app because of that.
  Heat, background grain and the top seam now go through the Bayer matrix (7 heat steps), on the games' screen-scaled dither cell (2–4 px).
  Redone from scratch: the horizon of noisy heat became a centred light (like the other rooms) that grows on the in-breath and shrinks on the out. Like the launcher's Breath preview, the inside is smooth (a warm radial gradient with the brand fog as a faint sheen and a soft highlight) and the dither only dissolves the edge, a near-constant band, into a violet halo. The light is a perfect circle, 18–36% of the short side, anchored so its top stays under the text; on wide screens it runs past the bottom edge. Session controls moved to the top right (the clock drops below them under 560px). Three echo rims trail the breath as dotted dither rings, kept outside the edge band, single-cell embers drift with it, and the bell sends a ring outward. Eyes closed thins the light to a dotted lattice. Faint values are cut before the Bayer step, or 1 cell in 16 stays lit across the screen.
  The breath cue followed: the filtered-noise "waves" became a warm pad on the drone's chord (Gadd9 or Em add9, soft-harmonic oscillators in detuned, drifting pairs plus a sub). It swells with the breath and its lowpass opens 240 Hz → 2.6 kHz on the way in and closes on the way out. Level set a little under the old cue by offline RMS.

## 6. Content
- [x] Intro screen for each subpage - show game/app name, just like it appears on Launch screen. No big "Calmwell" header - we already have it on top. Copy on the intro screen should introduce player into the game, what is it, how to play, etc. If instructions or settings are longer, hide them in modal, or side panel, behind the button click.
- [x] **Review copy and app names.** Consistent tone, names, taglines, page titles. Early agentic context had mentions of "therapist with malitious intents" - it was coming from original inspiration as Calmwell is fictional company in another project that I'm working on that basically is doing mind control. But in this app I'd like to keep it straight. We can cut the fluff.
- [x] **Check "how to play"** text in each game matches actual behavior. Make instructions less cryptic, ie Fields instructions mention the fog and disturbances, the thereapeutic framing goes too far in this example. Same for Ponds etc. We show abstract graphics and player won't correlate it with our inspirations.
- [ ] **English + Polish translations** (prep done: every page's text is in an `en` dictionary behind `tr()`/`t()`, shared strings in `Calmwell.COMMON`, `t.n` plurals, `t.on` for language change; still to do: `pl` entries, launcher language control, re-render JS-built text such as stats on change). All pages, including launcher. Simple dictionary object per language, language switch in shared settings, choice persisted (default from browser language). `Calmwell.i18n` and `settings.lang` exist; Breath already uses them.
- [x] Remove unnecessary leftover copies from prototypes


## 7. Games feedback
Cross-cutting
- [x] **Launcher intro: click anywhere to begin.** The first screen treats a tap anywhere as Begin. Games' intros keep their buttons only (they have stats, reset and settings).
- [x] **Back-to-launcher button unclickable.** The full-screen `#intro` covered the HUD's back link on every canvas game, so it couldn't be used on the intro screen. `#hud` now sits above `#intro` in `room.css`; its children stay hidden until Begin, except the back link, which is visible and clickable from the start. Hit-tested on desktop and 390px wide, intro and in-game.
- [x] **App title in the HUD.** Every room shows `Calmwell · <Name>` (the "Calmwell ·" part hides under 440px). The level/movement number moved to a `no. 01` counter on the right, hidden under 480px. Breath has no in-game HUD bar, so it is unchanged.
- [x] **Rename Fields to Sweeper.** Folder `src/sweeper/`, title, HUD, launcher. Save key is now `calmwell:sweeper` (migrates `calmwell:field`). The in-game copy still says "field" in places; left for the copy review.
- [x] **Launcher order and labels.** Order is Breath, Mandala, Ripples, Resonance, Nonogram, Sweeper, Chain, Threads, Breakout. The label over the name is now just the group: Practice, Listening, Thinking, Arcade. The saved "last room" index in the launcher now points at a different room for existing visitors; harmless.

Mandala
- [x] **Chimes in sync.** Swipe chimes should land on the beat: quantize to a grid (or the chant's pulse) instead of playing at the touch time.
- [x] **Quieter chimes.**
- [x] **More bass.** EQ/low-shelf boost so low chant notes are more prominent.
- [x] **Drums a bit louder.** Small bump only. (Chant/drum levels were deliberately left for this in section 4.)

Resonance
- [x] **Tap to probe the slider.** Tapping a spot plays that pitch on the scale; dragging stays for fine tuning. Probing is the natural way to search for the cue's match.
  Touching the pitch strip jumps the slider there (you hear it through your voice sine); drag continues relative from that spot.
- [x] **Cue sound cuts through.** Plate tail buries it. Try the chime voice used in other games, give it a longer tail, and duck/shorten the plate while the cue plays.
  New `Snd.cue`: 5 s tail, brighter partials, louder (.12 / .09 replay); plate voices go through a bus that ducks to .15 while it rings.

Chain
- [x] **Explain special blocks.** Intro now explains loops, blooms (match anything; clear 3×3, or row and column from nine) and frost (two cracks from neighbouring settles). One-time in-game lines the first time a bloom forms and when frost first arrives (`store.seen`).

