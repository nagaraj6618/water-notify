# Product decisions & context

The "why" behind this project, and what's still undecided. For the "how it's
built," see `architecture.md` and `design-system.md`.

## Context

A personal gift: a desktop app that reminds a girlfriend to drink water, but
feels like a love note instead of a generic utility or an "AI-made" app. It
runs as a real OS-level app (menu bar on Mac, system tray on Windows), not a
browser page. The reminder itself is a custom animated popup — not a plain
system notification — starring a cute cat mascot and messages written by the
boyfriend.

## Decisions made

- **Stack:** Electron, packaged for both Mac and Windows with
  `electron-builder` (Phase 5).
- **Mascot:** a cute cat character, in ~4 states: enter, idle/talk, happy,
  leave. Hand-built SVG by default, see `design-system.md`.
- **Popup:** custom frameless animated window, not a native OS toast.
- **Content:** her name/nickname + custom love messages (editable before
  shipping). No photos, no streak/reward game in v1.
- **Schedule:** every 1 hour by default, adjustable via a simple settings
  panel, with quiet hours that work correctly across midnight.
- **Startup:** auto-starts on login, lives quietly in the tray/menu bar.
- **Snooze mood escalation (added after Phase 1):** clicking "Remind me in
  10 min" makes the cat's exit mood escalate the more she snoozes *that*
  reminder in a row — sad (1st), pouty (2nd), angry (3rd+, capped there).
  "Angry" stays cute/exaggerated (pout, crossed paws, tiny steam puffs),
  deliberately not genuinely sulky, so it reads as funny rather than
  guilt-tripping. Resets to neutral only when she clicks "I drank it," not
  on the next unrelated hourly reminder. Full spec in `design-system.md`.

## Storyboard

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

The popup never steals focus or blocks typing — it's a small corner overlay
she can glance at and click, or ignore.

## Open items

Not blocking current work, but needed before the phases noted:

- **Her nickname and ~10–20 love messages** (and language) — needed for
  Phase 2's `messages.js`.
- **Her OS and chip** (Mac Intel/Apple Silicon, or Windows). A Windows
  installer and an Apple Silicon macOS build both exist now (see
  `roadmap.md`); if she's on an Intel Mac, that build still needs to be
  produced (`npm run dist:mac` currently only targets arm64, the host
  machine's own architecture).
- **Apple Developer account for code-signing?** Confirmed, not just
  theoretical now: both the Windows installer and the macOS build are
  unsigned, so Gatekeeper/SmartScreen warnings happen on first launch — see
  the root `README.md` → "Building an installer" for the exact
  click-through already documented there.

## Status

See `roadmap.md` for the phase-by-phase checklist.
