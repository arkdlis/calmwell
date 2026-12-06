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
- [ ] **Reset saved data.** All pages now save through `Calmwell.load/save` under `calmwell:<app>`; use `Calmwell.reset(app)` and `Calmwell.resetAll()` (the launcher already does). Add a "reset" option per app and a "reset all" in the launcher. Use a common key prefix (e.g. `calmwell:`) to make "reset all" trivial.
- [ ] **Common sound settings.** (One shared `volume` + `muted` already drive `Calmwell.audio.master` everywhere; split it into two.) Shared settings panel with two sliders: ambient volume and effects volume; persisted in `localStorage`, read by every app.
- [ ] **Normalize sound.** Audit gain levels per app; set effects to a common level and ambient drone/wind/hum clearly lower (later prototypes already do this: use them as reference). Route all audio through two shared gain nodes (ambient, effects): add them to `Calmwell.audio.master` and connect each game's wind/hum to the ambient one.

## 5. Visual consistency
- [ ] **UI audit & alignment.** Compare buttons, headers, fonts, spacing, colors, modals across apps; pick the dominant style and align outliers.
- [ ] **Redesign orbs in Chain and Threads.** Current colors clash with the rest of the design; use the shared palette, softer glow.

## 6. Content
- [ ] **Review copy and app names.** Consistent tone, names, taglines, page titles.
- [ ] **Check "how to play"** text in each game matches actual behavior.
- [ ] **English + Polish translations** on all pages, including launcher. Simple dictionary object per language, language switch in shared settings, choice persisted (default from browser language). `Calmwell.i18n` and `settings.lang` exist; Breath already uses them.


Games feedback
- in launch screen, on the very first intro accept click anywhere as the same as clicking cta
- back to launch screen button is not clickable on some pages, probably hidden behind some clickable overlay (canvas?)
- mandala
  - chimes (swipe) - ensure they play in sync, quantize if possible, make them quieter,
  - if we can EQ boost low frequencies a bit to make low bass sounds more prominent
  - make drums "a bit" louder
- resonance
  - make it posible to click on specific place on slider to play that sound on scale - it will allow to probe tones, rather than only sliding. Probing is more natural for searching match for cue sound. Swipe for fine tuning. Currently swipe is the only interaction.
  - Make cue sound more prominent, it gets lost in mix. Maybe use chime sound from other games, it pierces through the mix well.
- chains
  - explain different types of special blocks

Launch screen order
- (Practice) Breath
- (Listening) Mandala
- (Listening) Ripples
- (Listening) Resonance
- (Thinking) Nonogram
- (Thinking) Sweeper (fka Fields)
- (Thinking) Chain
- (Thinking) Threads
- (Arcade) Breakout



