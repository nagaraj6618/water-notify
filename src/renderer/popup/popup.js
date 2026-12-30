window.addEventListener('DOMContentLoaded', () => {
  const stageEl = document.getElementById('stage');
  const catArtEl = document.getElementById('cat-art');
  const laterBtn = document.getElementById('laterBtn');
  const mascot = Mascot.create({ stageEl, signalEl: catArtEl });

  window.popupAPI.onPlayEnter((payload) => {
    if (payload && payload.snoozeMinutes) {
      laterBtn.textContent = `Remind me in ${payload.snoozeMinutes} min`;
    }
    mascot.enter();
  });

  document.getElementById('drankBtn').addEventListener('click', () => {
    mascot.happy(() => {
      mascot.leave(() => window.popupAPI.sendAction('drank'));
    });
  });

  laterBtn.addEventListener('click', () => {
    mascot.leave(() => window.popupAPI.sendAction('later'));
  });
});
