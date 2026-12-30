# Setting it up on her laptop (Windows & macOS) — from-source fallback

**There's now a real installer — prefer that.** See the root
[README.md](../README.md) → "Building an installer"
(`npm run dist:win:installer` / `npm run dist:mac`). It auto-starts on its
own once installed (no scripts needed) and doesn't require Node.js on her
laptop at all.

This doc is the **from-source fallback**: running the app directly out of
this project folder (no build step) and wiring up auto-start manually with
the `scripts/enable-autostart-*` helpers. Useful for testing, or if you'd
rather not hand over a built binary — otherwise, use the installer instead.

## What you need on her laptop first

1. **Node.js** 18+ — download from [nodejs.org](https://nodejs.org) and run
   the installer (same for Windows and macOS). This gives her `npm`.
2. **This project's folder**, copied onto her laptop (USB drive, AirDrop,
   a zip over email/cloud storage, or `git clone` if you've pushed it
   somewhere). Any location is fine — the scripts below figure out the path
   automatically.

## One-time setup (both OSes)

Open a terminal (macOS: **Terminal**; Windows: **PowerShell**) in the
project folder, and run:

```sh
npm install
```

This downloads Electron's binary too — it can take a minute or two the
first time. If it seems to finish too fast and nothing works afterward, see
the **Troubleshooting** section in the root [README.md](../README.md) (the
"Electron binary didn't auto-download" issue is common on sandboxed/locked-
down networks).

Confirm it actually works before wiring up autostart:

```sh
npm start
```

A small terracotta dot should appear in the tray (Windows, bottom-right) or
menu bar (macOS, top-right). Click it → **"Show reminder (test)"** — the
cat popup should appear. Quit via the tray menu's **Quit** before
continuing.

## Making it auto-start at login

### macOS

```sh
./scripts/enable-autostart-macos.sh
```

This registers a **LaunchAgent** (`~/Library/LaunchAgents/com.waternotify.app.plist`)
that starts the app at every login, pointed directly at this project's own
Electron binary — no packaging needed. Log out and back in (or restart) to
confirm the tray icon appears on its own.

If the project folder arrived via AirDrop/zip/email, macOS may flag it as
quarantined and block it from running silently. If the LaunchAgent doesn't
seem to start anything after login, run this once and try again:

```sh
xattr -cr /path/to/water-notify
```

To undo autostart later:

```sh
./scripts/enable-autostart-macos.sh uninstall
```

### Windows

Open PowerShell in the project folder. If it refuses to run the script
("running scripts is disabled on this system"), that's Windows' default
script policy — this allows it just for this one PowerShell window,
without changing any system-wide setting:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\scripts\enable-autostart-windows.ps1
```

This drops a shortcut named **"Water Reminder"** into her Startup folder,
pointed directly at this project's own `electron.exe` — no packaging
needed, and no console window flashes on launch. Log out and back in (or
restart) to confirm the tray icon appears on its own.

To undo autostart later:

```powershell
.\scripts\enable-autostart-windows.ps1 -Uninstall
```

## Quitting vs. uninstalling autostart

Using the tray menu's **Quit** just closes the app for that session — it
comes back at the next login, which is the point of autostart. To actually
stop it from auto-starting, use the `uninstall` / `-Uninstall` command
above for her OS.

## Configuring reminder timing before you hand it over

Edit `config.json` in the project root (see the root
[README.md](../README.md) → "Configuring the reminder timing") **before**
running the autostart script, or restart the app afterward for a change to
take effect.

## Known rough edges (this from-source route specifically)

- She'll need Node.js installed on her laptop just to run this — the
  installer doesn't have this problem, which is the main reason to prefer
  it (see the callout at the top of this doc).
- No code-signing, so depending on how the folder got onto her laptop,
  macOS/Windows may be more cautious about running it the first time (see
  the quarantine note above). The installer has the same unsigned-build
  warning, documented in the root `README.md` → "Building an installer."
- If you ever move or rename the project folder on her laptop, re-run the
  autostart script — the shortcut/LaunchAgent has the old path baked in.
