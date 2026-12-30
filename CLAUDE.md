# CLAUDE.md

Guidance for Claude Code (or any AI tool) working in this repo.

## What this is

A personal gift: a romantic, animated water-reminder desktop app (Electron,
macOS + Windows) for the user's girlfriend. It must feel like a hand-made
love note, never like a generic/"AI-made" app. Full context:

- **[docs/decisions.md](docs/decisions.md)** — why, storyboard, decisions,
  open items.
- **[docs/architecture.md](docs/architecture.md)** — process model, file
  responsibilities, IPC contract, mascot state machine.
- **[docs/design-system.md](docs/design-system.md)** — palette, typography,
  "what to avoid," mascot anatomy, animation specs.
- **[docs/roadmap.md](docs/roadmap.md)** — phase-by-phase plan + status.
- **[docs/setup-on-her-laptop.md](docs/setup-on-her-laptop.md)** — how to
  install + auto-start this on her laptop today, pre-packaging.
- **[README.md](README.md)** — setup/run instructions (macOS + Windows).

Read `docs/decisions.md` and `docs/architecture.md` before making non-trivial
changes — don't re-derive context that's already written down there.

## Hard rules

- **No "AI-generated" look.** No purple/blue gradients, no glassmorphism, no
  emoji used as actual artwork, no generic rounded-card SaaS styling. See
  `docs/design-system.md` → "What to avoid."
- **Self-hosted fonts only.** Never add a Google Fonts (or any CDN) link.
  Fonts live in `assets/fonts/`, loaded via local `@font-face`. The popup's
  CSP (`default-src 'self'`) blocks remote fonts anyway.
- **contextIsolation stays on.** The popup window keeps
  `contextIsolation: true` / `nodeIntegration: false`. Any new main↔renderer
  communication goes through `preload.js`'s `contextBridge`, never by
  flipping those flags off.
- **Build phases are gated.** See `docs/roadmap.md`. Don't jump ahead to a
  later phase's full scope without the user's go-ahead — small, explicitly
  requested slices (like a config file) are fine and expected to land ahead
  of their "official" phase; just keep docs in sync when that happens.
- **Keep docs in sync.** When a design or architecture decision changes,
  update the relevant file under `docs/` in the same change — don't let them
  drift from the code. `plans/v1-plan.md` is a frozen snapshot and should
  not be edited; new decisions go in `docs/decisions.md` instead.

## Commands

```sh
npm install
npm start                        # run in dev; lives in tray/menu bar only
WN_DEBUG_AUTOSHOW=1 npm start     # auto-opens the popup ~0.6s after launch
```

No test suite yet. No build/lint step yet (plain HTML/CSS/JS renderer, no
bundler). Electron sometimes needs `node node_modules/electron/install.js`
run manually if its binary didn't auto-download — see README
"Troubleshooting."

## Code style

- Plain JS, no TypeScript, no framework, no bundler in the renderer — keep
  it that way unless the user asks to add one.
- Comments explain *why*, not *what* — see the existing files for the level
  of comment density expected.
- Small, single-purpose files over large ones (`tray-icon.js`,
  `popup-window.js`, etc. are each one concern).
