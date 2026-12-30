// Small state machine for the cat mascot. Kept separate from popup.js so the
// artwork/animation logic can be swapped (e.g. for a licensed asset pack)
// without touching how the popup decides when to call these states.
//
// `stageEl` gets the state-* class (CSS fans that out to the cat art, speech
// bubble, sparkles, etc). `signalEl` is the one element whose CSS animation
// defines "this state is finished" — every state's signalEl animation must
// have a matching duration, since that's what onDone() waits for.
//
// Usage: const mascot = Mascot.create({ stageEl, signalEl: catArtEl });
//        mascot.enter(); mascot.idle(); mascot.happy();
//        mascot.leave(onDone);              // neutral leave
//        mascot.leave(onDone, 'sad');       // mood variant — see
//        mascot.leave(onDone, 'pouty');     // design-system.md "Mood
//        mascot.leave(onDone, 'angry');     // variants (snooze escalation)"
(function (global) {
  const STATES = ['state-enter', 'state-idle', 'state-happy', 'state-leave'];
  const MOODS = ['mood-sad', 'mood-pouty', 'mood-angry'];

  function create({ stageEl, signalEl }) {
    function setState(state, mood) {
      stageEl.classList.remove(...STATES, ...MOODS);
      // Reflow so re-adding the same class still restarts its CSS animation.
      void stageEl.offsetWidth;
      stageEl.classList.add(state);
      if (mood) {
        stageEl.classList.add(`mood-${mood}`);
      }
    }

    function onceAnimationEnds(callback) {
      const handler = (event) => {
        if (event.target !== signalEl) return;
        signalEl.removeEventListener('animationend', handler);
        callback();
      };
      signalEl.addEventListener('animationend', handler);
    }

    return {
      enter(onDone) {
        setState('state-enter');
        onceAnimationEnds(() => {
          this.idle();
          if (onDone) onDone();
        });
      },
      idle() {
        setState('state-idle');
      },
      happy(onDone) {
        setState('state-happy');
        onceAnimationEnds(() => onDone && onDone());
      },
      leave(onDone, mood) {
        setState('state-leave', mood);
        onceAnimationEnds(() => onDone && onDone());
      },
    };
  }

  global.Mascot = { create };
})(window);
