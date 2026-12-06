# Backlog

Goal: just enough polish to publish on GitHub Pages and share with friends. Not perfect, just fun. Work for later; items are roughly in suggested order.

## 1. Structure & hosting
- [x] **Organize file structure.** Decide on layout (e.g. `index.html` at the publish root, apps in `apps/<name>/index.html`, shared `assets/` for CSS/JS). Keep it no-build, plain static files.
- [x] **Localhost preview.** Add a `mise.toml` pinning Node and a `serve` task running `npx serve` on the publish root (`mise run serve`). Document it in the README. Needed anyway once shared files are loaded via relative paths (ES modules/fetch don't work on `file://`).
- [ ] **Deploy to GitHub Pages.** (workflow added; enable Pages source = GitHub Actions, then verify and add the live URL to the README.) Enable Pages (GitHub Actions or branch/folder), check relative links work under the `/calmwell/` subpath, add the live URL to the README. Do last.

## 2. Launcher & navigation
- [x] **Single launcher** (`index.html`) linking every app; verify all 9 apps are listed with correct links.
- [x] **Back-to-launcher button** in every app, same position and style.

## 3. Shared code (enables most items below)
- [ ] Extract a small shared CSS (tokens, buttons, header) and shared JS (audio, storage, i18n, settings) used by all pages.

## 4. Settings & state
- [ ] **Reset saved data.** Audit each app's `localStorage` use (all 10 pages use it). Add a "reset" option per app and a "reset all" in the launcher. Use a common key prefix (e.g. `calmwell:`) to make "reset all" trivial.
- [ ] **Common sound settings.** Shared settings panel with two sliders: ambient volume and effects volume; persisted in `localStorage`, read by every app.
- [ ] **Normalize sound.** Audit gain levels per app; set effects to a common level and ambient drone/wind/hum clearly lower (later prototypes already do this: use them as reference). Route all audio through two shared gain nodes (ambient, effects).

## 5. Visual consistency
- [ ] **UI audit & alignment.** Compare buttons, headers, fonts, spacing, colors, modals across apps; pick the dominant style and align outliers.
- [ ] **Redesign orbs in Chain and Threads.** Current colors clash with the rest of the design; use the shared palette, softer glow.

## 6. Content
- [ ] **Review copy and app names.** Consistent tone, names, taglines, page titles.
- [ ] **Check "how to play"** text in each game matches actual behavior.
- [ ] **English + Polish translations** on all pages, including launcher. Simple dictionary object per language, language switch in shared settings, choice persisted (default from browser language).
