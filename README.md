# Calmwell

A small collection of quiet browser games and practices: breathing, listening, making music, puzzles and places to wander. Made for fun, no build step.

Each app is an HTML file with inline CSS/JS in `src/<name>/index.html`; `src/index.html` is the launcher and `src/` is the publish root. Shared styles, saves, settings, audio helpers and i18n live in `src/shared/` (see the header of `calmwell.js`). All text goes through `Calmwell.i18n` dictionaries (English and Polish). Deployed to GitHub Pages by `.github/workflows/pages.yml` on every push to `main`.

Preview locally with `mise run serve` (Node via mise). See the [game design docs](docs/game-design/README.md), the [design system](docs/design-system/README.md), and [feedback and planned work](docs/Feedback.md).

License: see [LICENSE](LICENSE).
