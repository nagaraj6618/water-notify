# Roadmap

Build phases, in order. Stop for approval after each — don't start the next
phase's code until the current one is confirmed. See `plans/v1-plan.md` for
the full plan this was approved from.

- [x] **Plan agreed**
- [x] **Phase 1 — Popup + animated cat, triggered manually.**
      A temporary tray item ("Show reminder (test)") opens the popup on
      demand; goal was to get the look/feel/animation approved before
      building anything real on top of it. Delivered: tray with a
      programmatic dot icon, the frameless/transparent popup window, the
      full cat SVG + speech bubble + buttons, all four mascot states wired
      end to end (buttons currently just close the popup — no persistence
      yet). See `architecture.md` and `design-system.md` for what exists.
      **Awaiting your visual sign-off before Phase 2.**
- [x] **Pulled forward from Phase 3 — `config.json` + minimal scheduler.**
      A real (if intentionally minimal) timer loop now exists:
      `config.json` (root) holds `reminderIntervalMinutes` and
      `snoozeMinutes`; `src/main/scheduler.js` fires the popup on that
      interval and reschedules on "drank"/"later". No persisted
      `nextDueAt`, no quiet hours, no sleep/wake handling yet — see
      `architecture.md` → "Config & minimal scheduler" for exactly what's
      still missing before this becomes the real Phase 3 scheduler.
- [x] **Pulled forward from Phase 2 — snooze mood escalation.**
      Clicking "Remind me in N min" now plays a sad (1st snooze) / pouty
      (2nd) / angry (3rd+, capped, still cute — crossed paws, steam puffs,
      never genuinely sulky) `leave` mood, tracked via a `snoozeCount` in
      `popup-window.js` that resets only on "I drank it." Verified end to
      end by driving real clicks through the real IPC path (not just
      visually): each click produced the correct `mood-*` class, and the
      counter correctly hit 0 after "drank." Full spec in
      `design-system.md` → "Mood variants (snooze escalation)" and
      `architecture.md` → "Mascot state machine" / "IPC contract".
- [ ] **Phase 2 — Messages + remaining button interactions.**
      `src/main/messages.js` (her nickname + love-message list), message
      rotation into the bubble, the ~45s auto-dismiss-if-ignored behavior
      from the storyboard.
- [ ] **Phase 3 — Real scheduler + tray menu.**
      Rewrite `src/main/scheduler.js` (the minimal version above gets
      replaced, not extended) to add: persisted `nextDueAt` that survives
      an app restart, quiet-hours logic, sleep/wake catch-up (at most one
      missed reminder, never a backlog burst). Tray menu grows: Pause for
      today, Show now becomes the real trigger (the "(test)" label comes
      off).
- [x] **Pulled forward from Phase 4 — auto-start scripts, pre-packaging.**
      `scripts/enable-autostart-macos.sh` (LaunchAgent) and
      `scripts/enable-autostart-windows.ps1` (Startup-folder shortcut) both
      point straight at this project's own Electron binary — no packaged
      `.app`/`.exe` needed. Now superseded for anyone using the real
      installer below (see the next item) — these scripts remain only for
      running from source without packaging. Full walkthrough in
      `setup-on-her-laptop.md`.
- [x] **Pulled forward from Phase 5 — real installers + native auto-start.**
      `npm run dist:win` (portable `.zip`, x64), `npm run dist:win:installer`
      (a real NSIS `Setup.exe`, x64 — built and confirmed as a genuine
      Windows PE32 installer via `file`, but not yet run on an actual
      Windows machine), and `npm run dist:mac` (`.dmg` + `.zip`, Apple
      Silicon only) all work — see `package.json`'s `"build"` config.
      `config.json` ships as a plain editable file next to the installed
      app (`extraResources`), not buried inside the asar archive. Because
      there's now a real packaged app/exe with its own name and icon,
      `app.setLoginItemSettings({ openAtLogin: true })` in `index.js`
      (guarded by `app.isPackaged`) is reliable — confirmed it actually
      registers in macOS's Login Items when the packaged `.app` runs.
      **Still missing before this is "real" Phase 5:** no code signing/
      notarization (Gatekeeper/SmartScreen warnings are expected — see
      `decisions.md` → "Open items"), default Electron icon (no custom app
      icon yet), no macOS Intel (x64) build produced, no Windows ARM64
      build needed/produced, and the Windows installer has only been
      verified by file format, never actually run on Windows.
- [ ] **Phase 4 — Settings window + quiet hours.**
      `src/renderer/settings/` (interval slider, quiet-hours pickers, pause
      toggle) + `src/main/settings-store.js` (JSON in `userData`).

## Verification checklist (ongoing, not a one-time gate)

- A dev-only env flag shortens the reminder interval to seconds, so the full
  cycle (trigger → popup → button → next schedule) can be tested in under a
  minute. (`WN_DEBUG_AUTOSHOW=1` exists today for Phase 1's manual-trigger
  testing; a similar flag for the real interval is expected in Phase 3.)
- System sleep/wake doesn't cause a burst of missed reminders.
- Quiet hours correctly suppress popups overnight and resume after,
  including across midnight.
- Popup appears correctly on a second monitor (follows the display nearest
  the cursor, not always the primary).
- Popup doesn't appear over / steal focus from a fullscreen app (e.g. a
  video call).
- Auto-start survives a real reboot — now testable (packaged builds exist)
  but not yet actually tested across a real reboot on either OS.
- After each phase that touches the window or tray, a quick smoke test on
  the actual target OS — transparency and tray-icon rendering differ
  between macOS and Windows.
