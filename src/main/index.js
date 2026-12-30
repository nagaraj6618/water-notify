const { app, Tray, Menu, ipcMain } = require('electron');
const { createDotIcon } = require('./tray-icon');
const { showPopup, hidePopup, getSnoozeCount, setSnoozeCount } = require('./popup-window');
const scheduler = require('./scheduler');

// Only one copy should ever run, since she'd otherwise get doubled-up reminders.
if (!app.requestSingleInstanceLock()) {
  app.quit();
}

// Keep a module-level reference so the Tray isn't garbage-collected.
let tray = null;

function createTray() {
  tray = new Tray(createDotIcon({ size: 32, hex: '#D4846B' }));
  tray.setToolTip('Water Reminder');

  const menu = Menu.buildFromTemplate([
    { label: 'Show reminder (test)', click: () => showPopup() },
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() },
  ]);
  tray.setContextMenu(menu);
}

app.whenReady().then(() => {
  // No Dock icon on macOS: this app lives in the tray/menu bar only.
  if (process.platform === 'darwin' && app.dock) {
    app.dock.hide();
  }

  // Only register for a packaged build: setLoginItemSettings is unreliable
  // for an unpackaged dev run (macOS sees it as "Electron.app", not this
  // app specifically) — see scripts/enable-autostart-* for the dev-time
  // equivalent, which this supersedes once the app is actually installed.
  if (app.isPackaged) {
    app.setLoginItemSettings({ openAtLogin: true });
  }

  createTray();
  scheduler.start();

  if (process.env.WN_DEBUG_AUTOSHOW) {
    setTimeout(showPopup, 600);
  }
});

app.on('window-all-closed', (event) => {
  // A tray app must survive its popup window closing.
  event.preventDefault();
});

ipcMain.on('popup:action', (_event, action) => {
  hidePopup();
  if (action === 'drank') {
    setSnoozeCount(0);
    scheduler.onDrank();
  } else if (action === 'later') {
    setSnoozeCount(getSnoozeCount() + 1);
    scheduler.onLater();
  }
});
