# Glasses & Gravity

A charming single-player 2D story platformer where **Htoo Tin Zar Hlaing**, a resourceful girl with glasses, journeys across five hand-coded levels to rescue her friend **Min** from the Gray Keeper.

Built with **Phaser 3** + **Vite**. Fully client-side — no backend, no authentication. Playable on desktop (keyboard) and on mobile (Android Chrome with on-screen touch controls). All pixel art and sound effects are generated procedurally in code.

**[Play the game →](https://glasses-and-gravity.netlify.app)**

## Features

- **Responsive platforming:** Coyote time, jump buffering, and variable jump height create satisfying movement
- **Focus ability:** Hold SHIFT/F to reveal hidden platforms, highlight collectibles, and slow enemies
- **5 levels + story:** Narrative-driven progression with dialogue beats between each level
- **Cross-platform input:** Unified keyboard + touch controls without code branching
- **Procedurally generated art:** All sprites, tiles, and backgrounds drawn in code (CC0, no licensing)
- **WebAudio synthesis:** All 8 sound effects synthesized at runtime
- **Mobile-first design:** Fully playable on Android Chrome with device-rotation detection
- **Lives & checkpoints:** 3-life system (max 5) with per-level checkpoints
- **Collectibles:** Optional Focus Lens pickups tracked per level, encouraging exploration

## Controls

| Action | Desktop | Mobile (touch) |
| --- | --- | --- |
| Move | ← / → or A / D | ◀ ▶ buttons (bottom-left) |
| Jump | ↑ / W / SPACE | ▲ button (bottom-right) |
| Focus (glasses power) | hold SHIFT or F | hold 👓 button |
| Advance dialogue | SPACE / ENTER / click | tap |

**Focus** is Htoo's signature ability (unlocked after Level 1): hold it to
reveal hidden platforms and hidden lenses and to slow enemies — it drains the
blue meter, which recharges when released.

Other mechanics: 3 lives (glasses icons; spare-glasses pickups grant extras,
max 5), one mid-level checkpoint per level, and optional Focus Lens
collectibles tracked per level ("12 / 15 collected") — they never block
progress.

## Technology Stack

- **Game Engine:** [Phaser 3.80.1](https://phaser.io/) (MIT license)
- **Build Tool:** [Vite 5.4.0](https://vitejs.dev/) (MIT license)
- **Language:** JavaScript (ES6+)
- **Platform:** Browser (HTML5 Canvas, WebAudio API)
- **Hosting:** Netlify (static)

## Installation & Running

```bash
# Install dependencies
npm install

# Development server (with HMR)
npm run dev          # Opens http://localhost:5173

# Production build
npm run build        # Output: dist/

# Preview built game locally
npm run preview      # Serves dist/ on a static server

# Regenerate pixel art
npm run assets       # Generates PNG sprites into public/assets/
```

## Architecture Overview

**Scene-Based State Machine:** The game uses Phaser's scene manager to flow through boot → title → story → level → rescue → gameover. Each level inherits from a shared `LevelScene` base class that handles physics, collisions, checkpoint logic, and the focus ability.

**Procedural Asset Generation:** All pixel art (sprites, tiles, backgrounds) is generated at build time via a custom PNG encoder in `scripts/generate-assets.mjs`. This eliminates external asset dependencies and enables parameterized design (e.g., tweak hair color in one line of code).

**Unified Input Abstraction:** Keyboard and touch input feed into a shared state object, enabling simultaneous input (e.g., hold arrow key while tapping jump button) without code branching.

**Grid-Based Level Authoring:** Levels are defined as builder method calls (`ground()`, `plat()`, `lensRow()`, etc.) that place tiles on a grid, making level definitions readable and maintainable.

## Regenerating Pixel Art

All sprites, tiles, and backgrounds are **original pixel art drawn by code** (no downloaded packs):

```bash
npm run assets    # Regenerate PNGs into public/assets/
```

Edit `scripts/generate-assets.mjs` to tweak palettes, character poses, or tile designs, then re-run.

**Extending with external art:** To use Kenney.nl or OpenGameArt.org assets, keep the same file paths and frame sizes, and add attribution to `CREDITS.md`.

## Level editing

Levels live in `src/data/levels/level*.js` as small scripts that place tiles
on a grid via `builder.js` (one character = one 32px tile; the legend is at
the top of `builder.js`). If hand-coding layouts gets tedious, the free
[Tiled](https://www.mapeditor.org/) map editor is a good upgrade path: design
maps visually, export JSON into `src/data/levels/`, and adapt
`LevelScene.parseMap` to read the Tiled layer data.

## Deploying to Netlify (free)

The repo ships with `netlify.toml` (build: `npm run build`, publish: `dist`),
so either:

1. **Git-connected (recommended):** push this folder to GitHub/GitLab, then in
   Netlify choose *Add new site → Import an existing project* and pick the
   repo. Netlify reads `netlify.toml` and auto-deploys on every push.
2. **Drag & drop:** run `npm run build` locally and drop the `dist/` folder
   onto https://app.netlify.com/drop.

No environment variables are needed.

## Testing on mobile

- Quick check: Chrome DevTools → device toolbar (Ctrl+Shift+M), pick a phone
  preset, reload — the touch overlay appears automatically on touch devices,
  and a "rotate your device" overlay shows in portrait.
- Real check before shipping: open the dev server or the Netlify URL on an
  actual Android phone in Chrome (for the dev server, use
  `npm run dev -- --host` and visit your computer's LAN IP). Multi-touch —
  moving while jumping — is the thing most worth verifying on real hardware.

## Project layout

```
public/assets/        generated sprites, tiles, UI art
scripts/              generate-assets.mjs (draws all PNGs in code)
src/
  scenes/             Boot, Title, Story, LevelScene (shared) + Level1–5,
                      Rescue (ending), GameOver
  entities/           Player (Htoo), Enemy (Slime/Bat), Collectible, Min
  ui/                 TouchControls (HTML overlay), Hud, DialogueBox
  data/               dialogue.js (story beats), levels/ (maps + builder)
  config.js           Phaser game config     main.js  entry point
  constants.js        game resolution        sfx.js   WebAudio sound effects
  state.js            lives / focus / lens tallies for the run
```

## License

All original code and pixel art (sprites, tiles, backgrounds) are released under the **MIT License** (see `LICENSE`).

Dependencies (Phaser, Vite) are MIT-licensed.

See `CREDITS.md` for detailed attribution of all libraries and assets.
