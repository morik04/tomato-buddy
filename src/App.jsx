import { useState, useEffect, useRef, useCallback } from 'react';
import './App.css';
import Tomato from './components/Tomato.jsx';
import StatsModal from './components/StatsModal.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import ScallopedBanner from './components/ScallopedBanner.jsx';
import { ensureAudio, playAlarm } from './utils/sound.js';

const DEFAULTS = {
  workMin: 25,
  shortBreakMin: 5,
  longBreakMin: 30,
  autoStart: false,
  darkMode: false,
};

const HOW_TO =
  'Type in a task, hit start, and focus for 25 minutes. When the timer ends, take a 5 minute break, then start the next cycle. Finish all 4 cycles to unlock a 30 minute long break — completed sessions are saved to your stats. Tweak timers, auto-start, and dark mode in settings.';

// Phases: 'work' | 'short' | 'long'
const phaseLabel = (phase) => {
  if (phase === 'work') return 'Start the timer!';
  if (phase === 'short') return 'Take a short break!';
  return 'Long break time!';
};

function loadSettings() {
  try {
    const raw = localStorage.getItem('tb_settings');
    if (!raw) return { ...DEFAULTS };
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULTS };
  }
}

function loadHistory() {
  try {
    const raw = localStorage.getItem('tb_history');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [settings, setSettings] = useState(loadSettings);
  const [history, setHistory] = useState(loadHistory);

  const [taskName, setTaskName] = useState('');
  const [phase, setPhase] = useState('work'); // 'work' | 'short' | 'long'
  const [cycle, setCycle] = useState(1); // 1..4 — which work cycle we're on
  const [completedCycles, setCompletedCycles] = useState(0); // 0..4
  const [secondsLeft, setSecondsLeft] = useState(DEFAULTS.workMin * 60);
  const [running, setRunning] = useState(false);
  const [finishedLong, setFinishedLong] = useState(false);

  const [showStats, setShowStats] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const intervalRef = useRef(null);
  const initialSecondsRef = useRef(DEFAULTS.workMin * 60);

  // Persist settings + history
  useEffect(() => {
    localStorage.setItem('tb_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('tb_history', JSON.stringify(history));
  }, [history]);

  // Apply dark mode class
  useEffect(() => {
    document.body.classList.toggle('dark', settings.darkMode);
  }, [settings.darkMode]);

  // Reset seconds when phase or settings change (only when not running)
  useEffect(() => {
    if (running) return;
    const next = durationForPhase(phase, settings) * 60;
    setSecondsLeft(next);
    initialSecondsRef.current = next;
  }, [phase, settings.workMin, settings.shortBreakMin, settings.longBreakMin]); // eslint-disable-line

  const advanceAfterPhase = useCallback(() => {
    // Determine next phase
    if (phase === 'work') {
      const newCompleted = completedCycles + 1;
      setCompletedCycles(newCompleted);
      if (newCompleted >= 4) {
        // After 4th work cycle, go to long break
        setPhase('long');
        setCycle(4);
      } else {
        setPhase('short');
      }
    } else if (phase === 'short') {
      setPhase('work');
      setCycle((c) => Math.min(4, c + 1));
    } else if (phase === 'long') {
      // Long break done — save task if name present and all 4 cycles done
      if (taskName.trim() && completedCycles >= 4) {
        const entry = {
          id: Date.now(),
          name: taskName.trim(),
          date: new Date().toISOString(),
          cycles: completedCycles,
        };
        setHistory((h) => [entry, ...h]);
      }
      setFinishedLong(true);
      setRunning(false);
    }
  }, [phase, completedCycles, taskName]);

  // Timer tick
  useEffect(() => {
    if (!running) {
      clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(intervalRef.current);
          setRunning(false);
          playAlarm();
          // Advance after tick settles
          setTimeout(() => {
            advanceAfterPhase();
          }, 0);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [running, advanceAfterPhase]);

  // Auto-start next phase if enabled
  useEffect(() => {
    if (!settings.autoStart) return;
    if (running) return;
    if (finishedLong) return;
    // Only auto-start if a task is entered and we're not at the very initial state
    if (!taskName.trim()) return;
    // Don't auto-start from cold — only after a phase just completed
    // We detect that by checking secondsLeft === full duration of phase and completedCycles > 0 or phase != 'work'
    const full = durationForPhase(phase, settings) * 60;
    if (secondsLeft !== full) return;
    if (phase === 'work' && completedCycles === 0 && cycle === 1) return;
    const t = setTimeout(() => setRunning(true), 600);
    return () => clearTimeout(t);
  }, [phase, settings.autoStart, running, finishedLong, taskName, secondsLeft, completedCycles, cycle, settings]);

  const handleStartPause = () => {
    if (finishedLong) return;
    if (running) {
      setRunning(false);
      return;
    }
    if (!taskName.trim()) return;
    ensureAudio();
    setRunning(true);
  };

  const handleRestart = () => {
    clearInterval(intervalRef.current);
    setRunning(false);
    setTaskName('');
    setPhase('work');
    setCycle(1);
    setCompletedCycles(0);
    setFinishedLong(false);
    const next = settings.workMin * 60;
    setSecondsLeft(next);
    initialSecondsRef.current = next;
  };

  const updateSettings = (next) => {
    setSettings((prev) => {
      const merged = { ...prev, ...next };
      // If user changed the current phase's duration and timer is not running, reflect it immediately
      return merged;
    });
  };

  const clearHistory = () => {
    setHistory([]);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  // Color interpolation red -> green based on progress
  const progress = initialSecondsRef.current > 0
    ? 1 - secondsLeft / initialSecondsRef.current
    : 0;
  const timerColor = lerpColor('#D63F3F', '#6B9E42', Math.max(0, Math.min(1, progress)));

  const fullSeconds = durationForPhase(phase, settings) * 60;
  const isPaused = !running && secondsLeft > 0 && secondsLeft < fullSeconds;
  const canInteract = !finishedLong && (running || taskName.trim().length > 0);
  const btnLabel = running ? 'pause' : isPaused ? 'resume' : 'start';
  const sessionActive = running || isPaused || completedCycles > 0;

  return (
    <div className="page">
      <ScallopedBanner title="tomato buddy" />

      <main className="container">
        <section className="intro">
          <div className="tomato-wrap">
            <Tomato />
          </div>
          <div className="intro-text">
            <h2 className="pomodoro-title">Pomodoro Method</h2>
            <p className="how-to">{HOW_TO}</p>
          </div>
        </section>

        <section className="bottom">
          <div className="timer-col">
            <p className="start-label">
              {finishedLong ? 'Great job!' : phaseLabel(phase)}
            </p>
            <div className="timer timer-text" style={{ color: timerColor }}>
              {mm}:{ss}
            </div>
            <button
              className={`start-btn ${!canInteract ? 'disabled' : ''} ${running ? 'is-running' : ''}`}
              onClick={handleStartPause}
              disabled={!canInteract}
              aria-label={`${btnLabel} timer`}
            >
              {btnLabel}
            </button>
          </div>

          <div className="task-col">
            <div className="task-box">
              <label className="task-label">
                <span className="task-label-text">Current task:</span>
                <input
                  className="task-input current-task-input"
                  type="text"
                  placeholder="type here…"
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  disabled={sessionActive}
                />
              </label>

              <div className="cycles-row">
                {[1, 2, 3, 4].map((n) => {
                  const done = completedCycles >= n;
                  return (
                    <div
                      key={n}
                      className={`cycle-circle ${done ? 'cycle-done' : ''}`}
                    >
                      <span className={`cycle-text ${done ? 'cycle-text-done' : ''}`}>
                        {done ? (
                          'done!'
                        ) : (
                          <>
                            cycle
                            <br />
                            {cycleWord(n)}
                          </>
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>

              <p className="cycles-hint">
                {finishedLong
                  ? 'All 4 cycles complete — enjoy your long break!'
                  : 'Finish all 4 cycles for a 30 minute break!'}
              </p>

              <div className="action-row">
                <button className="yellow-btn" onClick={handleRestart}>
                  restart
                </button>
                <button className="yellow-btn" onClick={() => setShowStats(true)}>
                  stats
                </button>
              </div>
            </div>
          </div>
        </section>

        <button className="settings-link" onClick={() => setShowSettings(true)}>
          settings
        </button>
      </main>

      {showStats && (
        <StatsModal
          history={history}
          onClose={() => setShowStats(false)}
          onClear={clearHistory}
        />
      )}
      {showSettings && (
        <SettingsModal
          settings={settings}
          onUpdate={updateSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}

function durationForPhase(phase, settings) {
  if (phase === 'work') return settings.workMin;
  if (phase === 'short') return settings.shortBreakMin;
  return settings.longBreakMin;
}

function cycleWord(n) {
  return ['one', 'two', 'three', 'four'][n - 1];
}

function lerpColor(hexA, hexB, t) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const r = Math.round(a.r + (b.r - a.r) * t);
  const g = Math.round(a.g + (b.g - a.g) * t);
  const bl = Math.round(a.b + (b.b - a.b) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

function hexToRgb(hex) {
  const s = hex.replace('#', '');
  return {
    r: parseInt(s.slice(0, 2), 16),
    g: parseInt(s.slice(2, 4), 16),
    b: parseInt(s.slice(4, 6), 16),
  };
}
