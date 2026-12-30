const fs = require('fs');
const path = require('path');
const { app } = require('electron');

// Lives at the project root (dev) or next to the packaged app, as a plain
// file outside the asar archive (see package.json "build.extraResources") —
// either way it's easy to find and hand-edit before shipping. Not the same
// thing as Phase 4's settings-store.js, which will hold *her*-adjustable
// settings persisted in userData once a real settings window exists.
const CONFIG_PATH = app.isPackaged
  ? path.join(process.resourcesPath, 'config.json')
  : path.join(__dirname, '..', '..', 'config.json');

const DEFAULTS = {
  reminderIntervalMinutes: 60,
  snoozeMinutes: 10,
};

// A bad value here would otherwise turn into a runaway popup loop.
const MIN_MINUTES = 1;

function sanitizeMinutes(value, fallback) {
  const num = Number(value);
  return Number.isFinite(num) && num >= MIN_MINUTES ? num : fallback;
}

function loadConfig() {
  let raw = {};
  try {
    raw = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  } catch (error) {
    console.warn(`[config] Couldn't read ${CONFIG_PATH}, using defaults.`, error.message);
  }

  return {
    reminderIntervalMinutes: sanitizeMinutes(
      raw.reminderIntervalMinutes,
      DEFAULTS.reminderIntervalMinutes
    ),
    snoozeMinutes: sanitizeMinutes(raw.snoozeMinutes, DEFAULTS.snoozeMinutes),
  };
}

// Read once at startup. The app needs a restart to pick up a config.json
// edit — there's no file-watching, since this file is meant to be edited
// before she's using it, not live-tuned while it's running.
const config = loadConfig();

module.exports = { config };
