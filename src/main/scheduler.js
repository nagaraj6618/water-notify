const { config } = require('./config');
const { showPopup } = require('./popup-window');

// A deliberately minimal scheduler: it just fires showPopup() on a timer
// driven by config.json. It does NOT yet do the things the real Phase 3
// scheduler needs (see docs/roadmap.md): no persisted nextDueAt (an app
// restart loses the current countdown and starts a fresh interval), no
// quiet hours, no sleep/wake catch-up logic. Good enough to make
// config.json's two values actually do something; not the final version.
let timer = null;

function minutesToMs(minutes) {
  return minutes * 60 * 1000;
}

function scheduleNext(delayMinutes) {
  if (timer) {
    clearTimeout(timer);
  }
  timer = setTimeout(showPopup, minutesToMs(delayMinutes));
}

function start() {
  scheduleNext(config.reminderIntervalMinutes);
}

// Call when she clicks "I drank it": back to the normal interval.
function onDrank() {
  scheduleNext(config.reminderIntervalMinutes);
}

// Call when she clicks "Remind me in N min": short snooze delay instead.
function onLater() {
  scheduleNext(config.snoozeMinutes);
}

module.exports = { start, onDrank, onLater };
