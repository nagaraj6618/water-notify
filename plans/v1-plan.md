# Plan v1 — Water Reminder (Romantic Desktop App)

> Approved plan, saved verbatim for reference. See `../PROJECT.md` for the
> living/updated version of this spec as the project evolves.

## Context
A personal gift project: a desktop app that reminds a girlfriend to drink water, but
feels like a love note instead of a generic utility or an "AI-made" app. It must run
as a real OS-level app (menu bar on Mac, system tray on Windows), not a browser page,
and the reminder itself should be a custom animated popup — not a plain system
notification — starring a cute cat mascot and messages written by the boyfriend.

Decisions already made with the user:
- **Stack:** Electron (packaged for both Mac and Windows with electron-builder).
- **Mascot:** a cute cat character, in ~4 states: enter, idle/talk, happy, leave.
- **Popup:** custom frameless animated window, not a native OS toast.
- **Content:** her name/nickname + custom love messages (editable before shipping).
  No photos, no streak/reward game for v1.
- **Schedule:** every 1 hour by default, adjustable via a simple settings panel,
  with quiet hours (e.g. sleeping time) that must work correctly across midnight.
- **Startup:** auto-starts on login, lives quietly in the tray/menu bar.

## Storyboard (since there's no visual yet)

```
 idle: nothing visible, just the tray icon

 trigger (every hour, outside quiet hours):
   ┌──────────────────────────────┐
   │   🐱  (cat peeks up from      │   <- slides/fades in from the
   │        bottom-right corner)   │      bottom-right of the screen
   │  ┌────────────────────────┐   │
   │  │ "Hey love, sip some    │   │   <- speech bubble, custom message
   │  │  water for me? 💧"     │   │
   │  └────────────────────────┘   │
   │     [ I drank it 💧 ]         │
   │     [ Remind me in 10 min ]   │
   └──────────────────────────────┘

 "I drank it"      -> cat does a happy bounce/sparkle animation (~1.5s), then leaves
 "Remind me later" -> cat waves, leaves immediately, re-triggers in 10 min
 ignored (no click for ~45s) -> cat quietly leaves on its own, counts as a normal
                                 skipped reminder, next one fires at the regular hour
```

The popup never steals focus or blocks her typing — it's a small corner overlay she
can glance at and click, or ignore.

## Art direction (must *not* look "AI generated")
- **No**: purple/blue gradients, glassmorphism cards, emoji used as the actual art,
  generic rounded-corner "SaaS" look, stock Lottie files that don't match each other.
- **Yes**: a warm, hand-drawn-feeling palette (e.g. soft cream background `#FFF8F0`,
  dusty rose `#E8B4B8`, warm terracotta accent `#D4846B`, deep plum text `#4A3540`).
- One bundled local font (not a default system font) — a soft rounded hand-written
  or friendly serif (e.g. self-hosted "Quicksand" + a script font for the message
  text), loaded as a local `@font-face`, no Google Fonts CDN call at runtime.
- Decoration: a few simple floating heart/petal shapes animated with CSS, not
  particle-library effects.

## Mascot approach (biggest risk)
Free Lottie packs rarely give matching idle/happy/leave states for the same
character. Plan:
1. **Default:** build the cat as layered SVG (body, ears, eyes, tail as separate
   groups) and animate it ourselves with CSS keyframes / Web Animations API —
   enter (slide+scale up), idle (slight bob + blink loop), happy (bounce + sparkle),
   leave (slide down+fade). Fully owned, consistent, no licensing risk.
2. **Fallback:** if hand-building the SVG proves too slow, source a single
   illustrator's licensed cat pack with matching states (check the licence covers
   commercial/personal distribution) rather than mixing random free assets.
3. Keep the mascot behind a small `MascotView` interface (`enter()`, `idle()`,
   `happy()`, `leave()`) so the art can be swapped later without touching app logic.

## Architecture

- **Main process** (`src/main/`)
  - `scheduler.js` — owns a persisted `nextDueAt` timestamp (not a naive 1-hour
    `setInterval`, which drifts and doesn't survive sleep). A short tick (~every
    10–15s) checks `Date.now() >= nextDueAt`. After system sleep/wake or screen
    unlock, shows at most one catch-up reminder, never a backlog burst.
  - Quiet hours check handles overnight ranges (e.g. 23:00–08:00) correctly.
  - `tray.js` — tray icon + menu: Show reminder now, Pause for today, Settings, Quit.
  - `popup-window.js` — creates the frameless, transparent, always-on-top,
    skip-taskbar `BrowserWindow`; positioned from the active display's
    `workArea` (bottom-right, above the taskbar/dock); shown with
    `showInactive()` so focus never leaves her current app; click-through
    disabled only on the actual visible shapes so empty transparent space
    doesn't block clicks underneath.
  - `settings-store.js` — reads/writes a JSON settings file in `app.getPath('userData')`
    (interval, quiet hours start/end, paused state).
  - `messages.js` — loads a separate local JSON/text file with her nickname and the
    list of love messages. Kept separate from settings so she never browses all the
    messages at once in a settings UI.
  - Single-instance lock (`app.requestSingleInstanceLock()`), no Dock icon on Mac
    (`app.dock.hide()`), `window-all-closed` does not quit the app.
  - Auto-start registered via `app.setLoginItemSettings` — only takes effect in the
    packaged app, not during `npm start` dev runs.

- **Renderer** (`src/renderer/popup/`)
  - `index.html` / `popup.css` / `popup.js` — the mascot, speech bubble, two buttons,
    decorative hearts. Pure HTML/CSS/JS, no framework needed at this size.

- **Renderer** (`src/renderer/settings/`)
  - A second small window: interval slider, quiet-hours start/end pickers, pause
    toggle. Opened from the tray menu.

- **IPC**: renderer buttons ("I drank it" / "remind later") send IPC events back to
  main, which updates `nextDueAt` and closes the popup.

## Build phases (stop for approval after each)

1. **Popup + animated cat, triggered manually** (e.g. a temporary "test" tray menu
   item). Goal: get the actual look, feel, and animation approved before building
   anything else — this is the part that most needs to match the "romantic, not
   AI-themed" bar.
2. **Messages + button interactions** (drank it / remind later / auto-dismiss,
   happy animation, message rotation).
3. **Scheduler + tray menu** (real hourly logic, pause, show-now, sleep/wake
   handling).
4. **Settings window + quiet hours + auto-start.**
5. **Packaging** for Mac (`.dmg`) and Windows (`.exe`/NSIS) via `electron-builder`,
   plus a basic unsigned-build install walkthrough (Gatekeeper/SmartScreen warnings
   are expected without paid code-signing certificates).

## Verification plan
- Add a dev-only env flag that shortens the interval to seconds, so the full
  cycle (trigger → popup → button → next schedule) can be tested in under a
  minute without waiting an hour.
- Manually test: system sleep/wake doesn't cause a burst of missed reminders;
  quiet hours correctly suppress popups overnight and resume after; popup
  appears correctly on a second monitor; popup doesn't appear/steal focus over
  a fullscreen app (e.g. a video call); auto-start survives a real reboot (only
  testable after packaging).
- After phase 1, do a quick packaged smoke test on the actual target OS, since
  window transparency and tray icon rendering can differ between Mac and Windows.

## Needed from you (not blocking, but needed before later phases)
- Her nickname and ~10–20 love messages (and language) for `messages.js`.
- Her OS and chip (Mac Intel/Apple Silicon, or Windows) — needed for phase 5 packaging.
- Whether you have an Apple Developer account for code-signing. Without it, macOS
  Gatekeeper will show an "unidentified developer" warning on first launch, and
  Windows SmartScreen may warn too — fine for a personal gift, but she'll need a
  one-time "open anyway" step that we should document for her.
