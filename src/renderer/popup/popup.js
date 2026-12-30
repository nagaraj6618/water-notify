// How many times this reminder's already been snoozed (before the click
// about to happen) -> which mood the leave animation plays. Capped at
// 'angry' — see design-system.md "Mood variants (snooze escalation)".
function moodForSnoozeCount(count) {
  if (count <= 0) return 'sad';
  if (count === 1) return 'pouty';
  return 'angry';
}

window.addEventListener('DOMContentLoaded', () => {
  const stageEl = document.getElementById('stage');
  const catArtEl = document.getElementById('cat-art');
  const laterBtn = document.getElementById('laterBtn');
  const mascot = Mascot.create({ stageEl, signalEl: catArtEl });

  let snoozeCount = 0;

  window.popupAPI.onPlayEnter((payload) => {
    if (payload && payload.snoozeMinutes) {
      laterBtn.textContent = `Remind me in ${payload.snoozeMinutes} min`;
    }
    snoozeCount = (payload && payload.snoozeCount) || 0;
    mascot.enter();
  });

  document.getElementById('drankBtn').addEventListener('click', () => {
    mascot.happy(() => {
      mascot.leave(() => window.popupAPI.sendAction('drank'));
    });
  });

  laterBtn.addEventListener('click', () => {
    const mood = moodForSnoozeCount(snoozeCount);
    mascot.leave(() => window.popupAPI.sendAction('later'), mood);
  });
});
