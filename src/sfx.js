// Tiny WebAudio synth for sound effects — no audio files, no licenses needed.
// Every effect is a short oscillator envelope. Volumes kept low on purpose.
let ctx = null;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone({ f0, f1 = f0, dur = 0.1, type = 'square', vol = 0.08, delay = 0 }) {
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f0, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  // call once from a user gesture so mobile Chrome lets audio through
  unlock() { ensureCtx(); },

  jump() { tone({ f0: 300, f1: 560, dur: 0.12, type: 'square', vol: 0.06 }); },
  stomp() { tone({ f0: 220, f1: 70, dur: 0.12, type: 'square', vol: 0.1 }); },
  hurt() { tone({ f0: 240, f1: 80, dur: 0.28, type: 'sawtooth', vol: 0.09 }); },
  collect() {
    tone({ f0: 880, f1: 1320, dur: 0.07, type: 'triangle', vol: 0.07 });
    tone({ f0: 1760, dur: 0.06, type: 'triangle', vol: 0.05, delay: 0.06 });
  },
  life() {
    tone({ f0: 523, dur: 0.09, type: 'triangle', vol: 0.08 });
    tone({ f0: 784, dur: 0.12, type: 'triangle', vol: 0.08, delay: 0.09 });
  },
  focus(on) {
    tone({ f0: on ? 440 : 820, f1: on ? 880 : 420, dur: 0.14, type: 'sine', vol: 0.06 });
  },
  checkpoint() {
    tone({ f0: 659, dur: 0.08, type: 'triangle', vol: 0.07 });
    tone({ f0: 988, dur: 0.1, type: 'triangle', vol: 0.07, delay: 0.08 });
  },
  complete() {
    [523, 659, 784, 1047].forEach((f, i) =>
      tone({ f0: f, dur: 0.14, type: 'triangle', vol: 0.08, delay: i * 0.11 }));
  },
  tick() { tone({ f0: 700, dur: 0.03, type: 'square', vol: 0.02 }); },
};
