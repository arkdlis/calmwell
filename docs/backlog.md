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

## 6. Content
- [ ] **Review copy and app names.** Consistent tone, names, taglines, page titles. Early agentic context had mentions of "therapist with malitious intents" - it was coming from original inspiration as Calmwell is fictional company in another project that I'm working on that basically is doing mind control. But in this app I'd like to keep it straight. We can cut the fluff.
- [ ] **Check "how to play"** text in each game matches actual behavior. Make instructions less cryptic, ie Fields instructions mention the fog and disturbances, the thereapeutic framing goes too far in this example.
- [ ] **English + Polish translations** on all pages, including launcher. Simple dictionary object per language, language switch in shared settings, choice persisted (default from browser language). `Calmwell.i18n` and `settings.lang` exist; Breath already uses them.


## Games feedback
- in launch screen, on the very first intro accept click anywhere as the same as clicking cta
- back to launch screen button is not clickable on some pages, probably hidden behind some clickable overlay (canvas?)  
- on games in top right corner, next to "Calmwell" text is shown number (presumably level). In this place all games/apps should have title of the app
- mandala
  - chimes (swipe) - ensure they play in sync, quantize if possible, make them quieter,
  - if we can EQ boost low frequencies a bit to make low bass sounds more prominent
  - make drums "a bit" louder
- resonance
  - make it posible to click on specific place on slider to play that sound on scale - it will allow to probe tones, rather than only sliding. Probing is more natural for searching match for cue sound. Swipe for fine tuning. Currently swipe is the only interaction.
  - Make cue sound more prominent, it gets lost in mix. Sound of plate has long tail, and often cues get buried. Maybe use chime sound from other games, it pierces through the mix well. Make the cue sound have longer tail as well.
- chains
  - explain different types of special blocks

Launch screen order
- (Practice) Breath
- (Listening) Mandala
- (Listening) Ripples
- (Listening) Resonance
- (Thinking) Nonogram
- (Thinking) Sweeper (fka Fields - let's rename it)
- (Thinking) Chain
- (Thinking) Threads
- (Arcade) Breakout



