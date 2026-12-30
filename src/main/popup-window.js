const { BrowserWindow, screen } = require('electron');
const path = require('path');
const { config } = require('./config');

const WINDOW_WIDTH = 300;
const WINDOW_HEIGHT = 270;
const MARGIN = 24;

let popupWindow = null;

function getBottomRightPosition() {
  const display = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
  const { x, y, width, height } = display.workArea;
  return {
    x: x + width - WINDOW_WIDTH - MARGIN,
    y: y + height - WINDOW_HEIGHT - MARGIN,
  };
}

function createPopupWindow() {
  const { x, y } = getBottomRightPosition();

  popupWindow = new BrowserWindow({
    width: WINDOW_WIDTH,
    height: WINDOW_HEIGHT,
    x,
    y,
    frame: false,
    transparent: true,
    hasShadow: false,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, '..', 'renderer', 'popup', 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  popupWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: false });
  popupWindow.loadFile(path.join(__dirname, '..', 'renderer', 'popup', 'index.html'));

  popupWindow.on('closed', () => {
    popupWindow = null;
  });

  return popupWindow;
}

function revealPopup() {
  const { x, y } = getBottomRightPosition();
  popupWindow.setPosition(x, y);
  popupWindow.showInactive();
  popupWindow.webContents.send('popup:play-enter', {
    snoozeMinutes: config.snoozeMinutes,
  });
}

function showPopup() {
  const isFreshWindow = !popupWindow || popupWindow.isDestroyed();

  if (isFreshWindow) {
    createPopupWindow();
    // First load is async: wait for it, or the renderer misses the
    // 'popup:play-enter' message and never runs its entrance animation.
    popupWindow.webContents.once('did-finish-load', revealPopup);
  } else {
    revealPopup();
  }
}

function hidePopup() {
  if (popupWindow && !popupWindow.isDestroyed()) {
    popupWindow.hide();
  }
}

module.exports = { showPopup, hidePopup };
