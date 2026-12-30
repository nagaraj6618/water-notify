#!/bin/sh
# Registers (or removes, with "uninstall") a per-user LaunchAgent that
# starts this app at login. Deliberately not using Electron's
# app.setLoginItemSettings() here: that API assumes a packaged, signed
# .app bundle (Phase 5, not done yet) — for an unpackaged dev app it's
# unreliable, since macOS sees it as "Electron.app", not this app
# specifically. A LaunchAgent pointed straight at this project's own
# Electron binary works today, from source, no packaging required.
set -e

PROJECT_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ELECTRON_BIN="$PROJECT_ROOT/node_modules/electron/dist/Electron.app/Contents/MacOS/Electron"
PLIST_LABEL="com.waternotify.app"
PLIST_PATH="$HOME/Library/LaunchAgents/$PLIST_LABEL.plist"
LOG_DIR="$HOME/Library/Logs/water-notify"

if [ "$1" = "uninstall" ]; then
  launchctl unload "$PLIST_PATH" 2>/dev/null || true
  rm -f "$PLIST_PATH"
  echo "Removed $PLIST_PATH — the app will no longer auto-start at login."
  exit 0
fi

if [ ! -x "$ELECTRON_BIN" ]; then
  echo "Error: Electron binary not found at:"
  echo "  $ELECTRON_BIN"
  echo "Run 'npm install' in $PROJECT_ROOT first (see README.md)."
  exit 1
fi

mkdir -p "$HOME/Library/LaunchAgents" "$LOG_DIR"

cat > "$PLIST_PATH" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>$PLIST_LABEL</string>
  <key>ProgramArguments</key>
  <array>
    <string>$ELECTRON_BIN</string>
    <string>$PROJECT_ROOT</string>
  </array>
  <key>RunAtLoad</key>
  <true/>
  <key>StandardOutPath</key>
  <string>$LOG_DIR/stdout.log</string>
  <key>StandardErrorPath</key>
  <string>$LOG_DIR/stderr.log</string>
</dict>
</plist>
EOF

launchctl unload "$PLIST_PATH" 2>/dev/null || true
launchctl load -w "$PLIST_PATH"

echo "Installed and loaded $PLIST_PATH"
echo "The app will now start automatically at every login."
echo "Logs (if something looks wrong): $LOG_DIR"
