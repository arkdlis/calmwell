# Calmwell

A small collection of quiet browser games and practices: breathing, listening, making music, puzzles and an arcade game. Made for fun, no build step.

Each app is an HTML file with inline CSS/JS in `src/<name>/index.html`; `src/index.html` is the launcher and `src/` is the publish root. Shared styles, saves, settings, audio helpers and i18n live in `src/shared/` (see the header of `calmwell.js`). All text goes through `Calmwell.i18n` dictionaries (English only for now, Polish next). Deployed to GitHub Pages by `.github/workflows/pages.yml` on every push to `main`.

Preview locally with `mise run serve` (Node via mise). See [docs/backlog.md](docs/backlog.md) for planned work.

License: see [LICENSE](LICENSE).
