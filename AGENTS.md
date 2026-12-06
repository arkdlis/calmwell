# Calmwell

Fun hobby project: prototype minigames/apps from a fictional therapy company. HTML pages with inline CSS/JS (no build step) in `src/`; `src/index.html` is the launcher. Shared code in `src/shared/` (`calmwell.css`, `room.css`, `calmwell.js`): use it for storage, settings, i18n and audio master instead of per-page copies. Target: GitHub Pages.

- Code quality: "good enough"; don't over-engineer or add tooling unprompted.
- Tools are managed with mise (Node via `mise.toml`, once added); serve locally with `npx serve`.
- Planned work lives in `docs/backlog.md`.
