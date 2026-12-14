let ctx = null;

function getCtx() {
  if (!ctx) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  return ctx;
}

// Call on a user gesture (e.g. the start click) so the context can make sound
// later when a timer ends — browsers auto-suspend contexts created outside of
// a gesture.
export function ensureAudio() {
  const c = getCtx();
  if (c && c.state === 'suspended') c.resume();
}

export function playAlarm() {
  const c = getCtx();
  if (!c) return;
  try {
    if (c.state === 'suspended') c.resume();
    const now = c.currentTime;

    // Three-note ascending chime: A5 → C#6 → E6 (a bright major triad)
    const notes = [
      { freq: 880.0, start: 0.0, dur: 0.35 },
      { freq: 1108.73, start: 0.18, dur: 0.35 },
      { freq: 1318.51, start: 0.36, dur: 0.7 },
    ];

    for (const n of notes) {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.value = n.freq;

      const t0 = now + n.start;
      const t1 = t0 + n.dur;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.25, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t1);

      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t0);
      osc.stop(t1 + 0.02);
    }
  } catch {
    // audio unavailable — silent fail
  }
}
