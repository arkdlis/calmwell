# Calmwell

Fun hobby project: prototype minigames/apps from a fictional therapy company. HTML pages with inline CSS/JS (no build step) in `src/`; `src/index.html` is the launcher. Shared code in `src/shared/` (`calmwell.css`, `room.css`, `calmwell.js`): use it for storage, settings, i18n and audio master instead of per-page copies. Target: GitHub Pages.

- Code quality: "good enough"; don't over-engineer or add tooling unprompted.
- Tools are managed with mise (Node via `mise.toml`, once added); serve locally with `npx serve`.
- Feedback and planned work live in `docs/Feedback.md` (the owner's notes). Unconfirmed bugs are listed in `docs/bugs.md`; remove an entry once fixed or ruled out.

## Docs

- `docs/game-design/<Game>.md`: product/game design of a game. Read it before changing that game. Index in `docs/game-design/README.md`.
- `docs/design-system/README.md`: shared look, voice, sound, screens and device conventions. Read it before UI work or starting a new game.

After a significant change to a game (mechanics, features, modes, shared conventions), update its design doc, and the design system if it's affected. Docs are a snapshot of how things are now, with light reasoning: no change logs or implementation detail. Unbuilt ideas go under "Next step ideas (for review)" at the bottom.
