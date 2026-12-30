# Water Reminder

A romantic, animated water-reminder desktop app (Electron, macOS + Windows).

This file covers **setup and running the app**. For what it is and why, see
[PROJECT.md](PROJECT.md) and [docs/](docs/) (architecture, design system,
roadmap).

## Status

Phase 1 (popup + animated cat) plus a minimal config-driven reminder loop
pulled forward from Phase 3 — see [docs/roadmap.md](docs/roadmap.md) for
exactly what that does and doesn't cover yet (no quiet hours, no sleep/wake
handling, doesn't survive an app restart). There **is** a real installer
now (see "Building an installer" below) — unsigned, so expect a one-time
Gatekeeper/SmartScreen warning on first launch — but it hasn't been handed
to anyone yet.

## Configuring the reminder timing

Edit `config.json` in the project root:

```json
{
  "reminderIntervalMinutes": 60,
  "snoozeMinutes": 10
}
```

- `reminderIntervalMinutes` — how often the reminder pops up.
- `snoozeMinutes` — how long "Remind me in N min" actually waits (the
  button label updates to match this automatically).

Restart the app (`npm start`) after editing — there's no live reload of
this file.

## Requirements

- **Node.js** 18 or newer (tested with Node 20). Download from
  [nodejs.org](https://nodejs.org) — the installer includes `npm`.
- **macOS**: 11 (Big Sur) or newer.
- **Windows**: Windows 10 or 11.
- No Xcode / Visual Studio Build Tools needed — Electron ships a prebuilt
  binary; this project has no native dependencies that need compiling.

## Development setup

The steps are the same on both OSes; shell syntax differs slightly.

### macOS

```sh
cd path/to/water-notify
npm install
npm start
```

### Windows

PowerShell or Command Prompt:

```powershell
cd path\to\water-notify
npm install
npm start
```

### Running it

The app has **no window on launch** — it lives in the tray (Windows) /
menu bar (macOS) as a small terracotta dot. Click it and choose **"Show
reminder (test)"** to trigger the popup.

For faster design iteration without clicking the tray every time, set
`WN_DEBUG_AUTOSHOW=1` and the popup appears automatically ~0.6s after
launch:

```sh
# macOS
WN_DEBUG_AUTOSHOW=1 npm start
```

```powershell
# Windows (PowerShell)
$env:WN_DEBUG_AUTOSHOW=1; npm start
```

```bat
:: Windows (Command Prompt)
set WN_DEBUG_AUTOSHOW=1 && npm start
```

To quit, use the tray menu's **Quit** item (closing the popup window does
not quit the app — that's intentional, it's a background/tray app).

## Troubleshooting

- **`npm install` finishes but `npm start` can't find the Electron
  binary / nothing happens on launch.** Electron's own install step
  (which downloads its prebuilt binary — tens of MB) sometimes doesn't run
  automatically behind a restrictive network, proxy, or sandboxed shell.
  Fix by running its installer manually, then try `npm start` again:

  ```sh
  node node_modules/electron/install.js
  ```

  (Same command on Windows — it's a Node script, not a shell script.)

- **A security prompt appears asking to allow network access on first
  launch (macOS).** The OS-level firewall sometimes flags any new app's
  first network-ish activity; this app itself makes no network calls, so
  it's safe to allow or deny either way without affecting functionality.

## Building an installer

```sh
npm run dist:win            # portable .zip, Windows x64, no installer UI
npm run dist:win:installer  # real Setup.exe (NSIS), Windows x64 — hand her this one
npm run dist:mac            # .dmg + .zip, macOS Apple Silicon (arm64) only
```

All three work cross-platform — you can build the Windows `.exe` from
macOS (electron-builder bundles its own NSIS tooling; Wine is not needed).
Output lands in `dist/` (gitignored). `config.json` is copied in next to
the installed app as a plain file (see `package.json`'s
`"build.extraResources"`), not sealed inside the app — so you can still
hand-edit reminder timing after building, before you hand it over.

**Unsigned build, so this is expected, not a bug:**
- **Windows:** SmartScreen will show "Windows protected your PC" — click
  **More info** → **Run anyway**. Only needed once.
- **macOS:** Gatekeeper will refuse a plain double-click the first time —
  right-click (Control-click) the app → **Open** → **Open** again in the
  dialog. Only needed once. (There's also no Intel/x64 Mac build yet —
  only Apple Silicon — see `docs/roadmap.md`.)

**Auto-start:** the packaged app registers itself to start at login
automatically (`app.setLoginItemSettings`) — no extra step needed once
it's installed. (This is different from the `scripts/enable-autostart-*`
helpers below, which are for running *without* building an installer at
all — see `docs/setup-on-her-laptop.md` for when to use which.)

Not yet done: code signing/notarization, a custom app icon (ships with
Electron's default icon today), and this hasn't been run on an actual
Windows machine — only verified as a well-formed installer via `file`.

## Installing it for her from source (no build step, pre-packaging fallback)

Prefer the installer above. This from-source route (with its own separate
`scripts/enable-autostart-*` helpers, not the packaged app's built-in
auto-start) is for testing or if you'd rather not hand over a built binary
— see **[docs/setup-on-her-laptop.md](docs/setup-on-her-laptop.md)** for
the full Windows + macOS walkthrough.

## Project structure

```
config.json            Reminder interval + snooze duration (see above)
src/main/              Electron main process (tray, popup window, config,
                        minimal scheduler, auto-start; settings UI is a later phase)
src/renderer/popup/    The animated reminder popup (HTML/CSS/JS, no framework)
assets/fonts/          Self-hosted OFL fonts (Quicksand, Caveat)
scripts/               enable-autostart-macos.sh / -windows.ps1 (from-source fallback)
dist/                  Build output (gitignored) — npm run dist:win / dist:mac
docs/                  Architecture, design system, roadmap, decisions, her-laptop setup
plans/                 Frozen snapshots of the approved plan
```

See [docs/architecture.md](docs/architecture.md) for what each file does.
