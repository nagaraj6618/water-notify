# Architecture

How the app is put together, and the contracts between its pieces. Written so
any AI tool or developer can resume work without re-reading every source file.

## Process model

This is a standard Electron two-process app:

- **Main process** (`src/main/`) — Node.js. Owns the tray icon, the popup
  window's lifecycle, and (in later phases) the reminder schedule and
  settings persistence. Nothing here renders UI directly.
- **Renderer process** (`src/renderer/popup/`) — Chromium, sandboxed. Pure
  HTML/CSS/JS, no framework, no bundler. Draws the mascot/bubble/buttons and
  reports button clicks back to main over IPC.
- **Preload script** (`src/renderer/popup/preload.js`) — the only bridge
  between them. `contextIsolation: true` and `nodeIntegration: false` are set
  on the popup `BrowserWindow`, so the renderer can only talk to main through
  the `window.popupAPI` surface this script defines.

```
src/main/
  index.js          App bootstrap: single-instance lock, tray + its menu,
                     Dock-icon hiding on macOS, registers auto-start when
                     packaged, starts the scheduler, the one ipcMain
                     listener.
  popup-window.js   Owns the single popup BrowserWindow: creation, frameless/
                     transparent/always-on-top flags, positioning, show/hide.
  tray-icon.js      Builds the tray's dot icon as an in-memory bitmap
                     (no .png asset file needed — see "Tray icon" below).
  config.js         Reads config.json (project root in dev, next to the
                     app via extraResources once packaged) once at startup;
                     see "Config & minimal scheduler" below.
  scheduler.js       Minimal timer-based reminder loop, driven by config.js.

src/renderer/popup/
  index.html        Markup: hearts, speech bubble, cat SVG, action buttons.
  popup.css         All styling + the state-machine's CSS animations.
  mascot.js         Mascot.create({stageEl, signalEl}) — see "Mascot state
                     machine" below.
  popup.js          Wires mascot.js to the DOM and to window.popupAPI.
  preload.js        contextBridge: exposes window.popupAPI to the renderer.
```

## Config & minimal scheduler

Added ahead of Phase 3, scoped tightly to just "let the two timing values be
configured" rather than the full scheduler described below.

- **`config.json`** (project root) — two fields, hand-edited before
  shipping: `reminderIntervalMinutes` (default 60) and `snoozeMinutes`
  (default 10). Not exposed in any UI — Phase 4's `settings-store.js` is the
  her-adjustable version of (part of) this, persisted in `userData` instead
  of the project tree.
- **`config.js`** — reads and validates `config.json` once at startup
  (clamped to a 1-minute minimum so a bad value can't cause a runaway popup
  loop). No file-watching: a `config.json` edit needs an app restart to take
  effect.
- **`scheduler.js`** — one `setTimeout` at a time. `start()` schedules the
  first reminder at `reminderIntervalMinutes`; `onDrank()` reschedules at
  the same interval; `onLater()` reschedules at `snoozeMinutes` instead.
  Called from `index.js`'s `popup:action` handler.
- **Known gaps vs. the real Phase 3 scheduler** (see `roadmap.md`): no
  persisted `nextDueAt` — quitting and relaunching the app restarts the
  countdown from `reminderIntervalMinutes`, losing whatever was left of the
  previous one. No quiet hours. No sleep/wake catch-up (if the computer
  sleeps through when the timer was due, it fires once on wake, which is
  the same end result the real scheduler wants — but incidentally here,
  not by design). Don't extend this file with quiet-hours/persistence logic;
  build that as the real `scheduler.js` rewrite in Phase 3 instead, reusing
  `config.js` for the two values it already owns.

## Packaging & auto-start

Pulled forward from Phase 5/4 (see `roadmap.md`) because they're needed to
actually hand this to someone. Config lives in `package.json`'s `"build"`
key (electron-builder):

- `"files"` is an explicit allowlist (`src/**/*`, `assets/**/*`,
  `package.json`) rather than electron-builder's default "everything
  except node_modules" — keeps `docs/`, `plans/`, `scripts/`, `README.md`
  etc. out of the shipped app.
- `"extraResources"` copies `config.json` to sit next to the installed app
  as a plain file, *outside* the `app.asar` archive — see `config.js`'s
  `app.isPackaged` branch, which reads from `process.resourcesPath` in
  that case instead of the project root. This is deliberate: a config file
  buried inside a compressed asar archive isn't realistically hand-editable
  after shipping, which would defeat the point of it existing.
- `npm run dist:win` / `dist:win:installer` / `dist:mac` — see root
  `README.md` → "Building an installer" for what each produces. Windows
  builds (both the portable zip and the NSIS installer) work from macOS
  without Wine — electron-builder bundles cross-platform NSIS tooling.
- **Auto-start**: `index.js` calls
  `app.setLoginItemSettings({ openAtLogin: true })`, guarded by
  `if (app.isPackaged)`. This API is unreliable for an unpackaged dev
  run (macOS/Windows would be registering "Electron" generically, not this
  app specifically) — gating on `isPackaged` is what makes it safe to call
  unconditionally at startup. Verified: running the packaged macOS `.app`
  actually adds "Water Reminder" to System Settings → Login Items. Not yet
  verified on Windows.
- For running *without* building a package at all (e.g. iterating on her
  laptop without rebuilding each time), `scripts/enable-autostart-macos.sh`
  / `-windows.ps1` remain as a separate, from-source mechanism — see
  `setup-on-her-laptop.md`. The two mechanisms don't share code and
  shouldn't be merged: one configures a specific packaged binary via the
  OS's own app-management API, the other points a login-item/shortcut at
  whatever Electron binary happens to be in `node_modules` right now.

## Not built yet (planned — see `roadmap.md`)

These modules are referenced by name in the original plan but don't exist
yet; they land in later phases. Don't assume they exist.

- `src/main/settings-store.js` — JSON file in `app.getPath('userData')`:
  interval, quiet-hours start/end, paused state.
- `src/main/messages.js` — her nickname + the love-message list, as a
  separate file from settings (see `design-system.md` → "Content").
- `src/renderer/settings/` — a second small window (interval slider,
  quiet-hours pickers, pause toggle), opened from the tray menu.
- Code signing/notarization, and a custom app icon (ships with Electron's
  default icon today).

## The popup window

Built in `popup-window.js`. Key flags and why:

| Flag | Value | Why |
|---|---|---|
| `frame` | `false` | No OS window chrome — it's a floating overlay, not a window. |
| `transparent` | `true` | Only the cat/bubble/buttons are opaque; everything else shows the desktop through. |
| `hasShadow` | `false` | Avoids Electron drawing a rectangular drop-shadow around the transparent window, which would look like a visible box. |
| `alwaysOnTop` | `true` | Stays visible over whatever she's doing. |
| `skipTaskbar` | `true` | It's a notification, not an app window — shouldn't show in the taskbar/Dock. |
| `resizable/movable/minimizable/maximizable/fullscreenable` | `false` | It's a fixed-size, fixed-position overlay; none of these apply. |
| `show: false` initially | — | Created hidden; `showPopup()` positions and reveals it. |

**Positioning**: `getBottomRightPosition()` reads
`screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea` —
the *work area* already excludes the taskbar (Windows) / Dock+menu bar
(macOS), and using the display nearest the cursor means it shows up on
whichever monitor she's actually looking at, not always the primary one.

**Showing without stealing focus**: `showInactive()` instead of `show()`.
This is deliberate — a reminder popup must never yank keyboard focus away
from whatever she's typing into.

**Singleton window, reused across triggers**: the window is created once and
then just hidden/shown — it is *not* destroyed and recreated each time,
because recreating it would throw away the loaded page and replay a page
load every time. Consequence: `did-finish-load` only fires once, so the
first `showPopup()` call has to wait for it before it's safe to message the
renderer (see `revealPopup()` vs `showPopup()` in the code) — every call
after that can message it immediately, since the page is already loaded and
listening. See the "fresh window vs already-loaded window" branch in
`showPopup()`.

## IPC contract

Two channels, both intentionally tiny:

| Channel | Direction | Payload | Meaning |
|---|---|---|---|
| `popup:play-enter` | main → renderer | `{ snoozeMinutes }` today; will also carry `snoozeCount` (planned, Phase 2) | "You're now visible — play the entrance animation." Sent right after `showInactive()`. `snoozeMinutes` comes straight from `config.js` and is only used to set the "Remind me in N min" button label. `snoozeCount` (not yet sent) will be how many times *this* reminder has already been snoozed (0 = fresh reminder) — see "Mood variants" in `design-system.md`; it'll decide which mood `leave` plays if she clicks "later" again. |
| `popup:action` | renderer → main | `'drank'` \| `'later'` | A button was clicked (after its own leave animation already finished in the renderer). Main hides the window and calls `scheduler.onDrank()` / `scheduler.onLater()` to reschedule the next popup. From Phase 2 on, main will also increment/reset a snooze counter here (see "Mascot state machine" below). |

Renderer-side, these are only reachable through `window.popupAPI`
(`preload.js`): `onPlayEnter(callback)` and `sendAction(action)`. Nothing
else is exposed — no `require`, no Node globals — because
`nodeIntegration: false` means the renderer can't reach Electron/Node APIs
any other way.

## Mascot state machine

`mascot.js` is deliberately decoupled from the actual cat artwork so the
character can be swapped later (see `design-system.md` → "Mascot approach")
without touching `popup.js` or the IPC wiring.

```js
const mascot = Mascot.create({ stageEl, signalEl });
mascot.enter(onDone);   // play once, then auto-switches to idle
mascot.idle();          // looping state, no callback
mascot.happy(onDone);   // play once (bounce + sparkles)
mascot.leave(onDone);   // play once (slide down + fade) — neutral mood
mascot.leave(onDone, mood); // planned, Phase 2: mood is 'sad'|'pouty'|'angry',
                             // applied as an extra class (e.g. `mood-sad`)
                             // alongside `state-leave` — see "Mood variants"
                             // in design-system.md. Only `leave` takes a mood;
                             // enter/idle/happy are unaffected.
```

- `stageEl` (`#stage`) gets exactly one `state-enter` / `state-idle` /
  `state-happy` / `state-leave` class at a time. All the actual CSS
  animations — on the cat, the bubble, the sparkles — are defined as
  descendant selectors off that class in `popup.css`, so one state change
  drives every visual element together.
- `signalEl` (`#cat-art`) is the *single* element whose `animationend` event
  `mascot.js` listens to, to know when a state's animation has finished and
  call `onDone`. **This means every state's rule for `#cat-art` must have a
  CSS `animation` with a real duration** — if you add a new state, give
  `#cat-art` an animation in it, even a trivial one, or `onDone` never fires.
- Re-triggering the same state (e.g. `enter` called twice) works because
  `setState()` forces a reflow (`void stageEl.offsetWidth`) between removing
  and re-adding the class — without that, the browser treats "add a class
  that's already applied" as a no-op and the CSS animation doesn't restart.

`popup.js` is the only place that sequences states against real
interactions: entrance on `popup:play-enter`, `happy → leave → sendAction('drank')`
on the first button, `leave → sendAction('later')` on the second.

## Tray icon

`tray-icon.js` builds the tray's dot icon as a raw BGRA pixel buffer at
runtime (`nativeImage.createFromBuffer`) instead of shipping a `.png` file.
It draws a filled circle with a 1px antialiased edge in whatever hex color
is passed in (currently the terracotta accent, `#D4846B`). This keeps the
icon in sync with the palette in one place and avoids needing an image
asset/export step for something this simple. If the tray icon ever needs to
be more detailed than a dot, switch to a real exported asset instead of
growing this function.

## Security notes

- `contextIsolation: true`, `nodeIntegration: false` on the popup window —
  standard Electron hardening, see `preload.js`.
- `index.html` sets a `Content-Security-Policy` meta tag
  (`default-src 'self'`, etc.) so only the app's own bundled files can load —
  no remote scripts/styles/fonts, which also keeps Electron's dev-mode CSP
  warning from firing.
- Fonts are self-hosted under `assets/fonts/` (OFL-licensed, see the
  `OFL-*.txt` files there) and loaded via local `@font-face` — never a
  Google Fonts (or any) CDN call at runtime. This was a deliberate art-
  direction requirement, not just a performance choice: a CDN font fetch
  would also be blocked by the CSP above.
