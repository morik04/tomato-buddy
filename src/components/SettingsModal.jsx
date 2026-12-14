import { useState } from 'react';

export default function SettingsModal({ settings, onUpdate, onClose }) {
  const [work, setWork] = useState(settings.workMin);
  const [shortB, setShortB] = useState(settings.shortBreakMin);
  const [longB, setLongB] = useState(settings.longBreakMin);
  const [autoStart, setAutoStart] = useState(settings.autoStart);

  const toggleDarkMode = (next) => {
    onUpdate({ darkMode: next });
  };

  const save = () => {
    onUpdate({
      workMin: clamp(+work || 1, 1, 180),
      shortBreakMin: clamp(+shortB || 1, 1, 120),
      longBreakMin: clamp(+longB || 1, 1, 240),
      autoStart,
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-shell" onClick={(e) => e.stopPropagation()}>
        <div className="modal-banner">
          <span className="banner-title">settings</span>
        </div>
        <svg
          className="banner-scallop modal-scallop"
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <ScallopPath />
        </svg>

        <div className="modal-body">
          <button className="modal-close" onClick={onClose} aria-label="close">
            ×
          </button>

          <h2 className="pomodoro-title" style={{ marginBottom: 16 }}>
            Timer lengths
          </h2>

          <div className="settings-grid">
            <label className="settings-field">
              <span>Work (min)</span>
              <input
                type="number"
                min="1"
                max="180"
                value={work}
                onChange={(e) => setWork(e.target.value)}
              />
            </label>
            <label className="settings-field">
              <span>Short break (min)</span>
              <input
                type="number"
                min="1"
                max="120"
                value={shortB}
                onChange={(e) => setShortB(e.target.value)}
              />
            </label>
            <label className="settings-field">
              <span>Long break (min)</span>
              <input
                type="number"
                min="1"
                max="240"
                value={longB}
                onChange={(e) => setLongB(e.target.value)}
              />
            </label>
          </div>

          <h2 className="pomodoro-title" style={{ marginTop: 20, marginBottom: 12 }}>
            Preferences
          </h2>

          <div className="toggle-row">
            <label className="toggle">
              <input
                type="checkbox"
                checked={autoStart}
                onChange={(e) => setAutoStart(e.target.checked)}
              />
              <span className="slider" />
              <span className="toggle-label">Auto-start next timer</span>
            </label>
          </div>
          <div className="toggle-row">
            <label className="toggle">
              <input
                type="checkbox"
                checked={settings.darkMode}
                onChange={(e) => toggleDarkMode(e.target.checked)}
              />
              <span className="slider" />
              <span className="toggle-label">Dark mode</span>
            </label>
          </div>

          <div className="action-row action-row-modal">
            <button className="yellow-btn" onClick={save}>
              save
            </button>
            <button className="yellow-btn" onClick={onClose}>
              cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ScallopPath() {
  const arcs = 36;
  const w = 1440;
  const arcW = w / arcs;
  const r = arcW / 2;
  let d = `M0 0 L${w} 0 L${w} 40 `;
  for (let i = arcs - 1; i >= 0; i--) {
    const cx = i * arcW + r;
    d += `L${cx + r} 40 A${r} ${r} 0 0 1 ${cx - r} 40 `;
  }
  d += 'L0 40 Z';
  return <path d={d} fill="var(--banner-red)" />;
}

function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}
