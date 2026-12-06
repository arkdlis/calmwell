# Calmwell

Prototypes of minigames and apps from the fictional mind-therapy company Calmwell. Built with Claude artifacts, made for fun.

Each app is an HTML file with inline CSS/JS in `src/<name>/index.html`; `src/index.html` is the launcher and `src/` is the publish root. Shared styles, saves, settings and audio helpers live in `src/shared/` (see the header of `calmwell.js`). Deployed to GitHub Pages by `.github/workflows/pages.yml` on every push to `main`.

Preview locally with `mise run serve` (Node via mise). See [docs/backlog.md](docs/backlog.md) for planned work.

License: see [LICENSE](LICENSE).
