# Water Reminder — Romantic Desktop App

A personal gift project: a desktop app that reminds a girlfriend to drink
water, but feels like a love note instead of a generic utility or an
"AI-made" app. Runs as a real OS-level tray/menu-bar app on both macOS and
Windows (Electron) — not a browser page — with a custom animated popup
(a cute cat mascot + messages written by the boyfriend) instead of a plain
system notification.

This file is a short pointer. The full project knowledge lives in `docs/`:

- **[docs/decisions.md](docs/decisions.md)** — why this exists, the
  storyboard, decisions made, and what's still open (her messages, target
  OS, code-signing).
- **[docs/architecture.md](docs/architecture.md)** — how the code is put
  together: process model, file responsibilities, the IPC contract, the
  mascot state machine, what's built vs. not-yet-built.
- **[docs/design-system.md](docs/design-system.md)** — the palette,
  typography, "what to avoid" rules, mascot anatomy, and animation specs.
- **[docs/roadmap.md](docs/roadmap.md)** — the phase-by-phase build plan and
  current status.
- **[docs/setup-on-her-laptop.md](docs/setup-on-her-laptop.md)** — how to
  actually install and auto-start this on her Windows/macOS laptop today,
  ahead of real packaging.
- **[plans/v1-plan.md](plans/v1-plan.md)** — the original plan, frozen as
  approved, for reference.

For setup and day-to-day running (macOS + Windows, dev and real-world use),
see the root **[README.md](README.md)**.

Any AI tool or collaborator picking this project up should start with
`docs/decisions.md` and `docs/architecture.md`.
