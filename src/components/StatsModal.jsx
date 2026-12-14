import { useMemo } from 'react';

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function StatsModal({ history, onClose, onClear }) {
  const byMonth = useMemo(() => {
    const counts = Array(12).fill(0);
    for (const h of history) {
      const d = new Date(h.date);
      if (!isNaN(d)) counts[d.getMonth()] += 1;
    }
    return counts;
  }, [history]);

  const maxCount = Math.max(1, ...byMonth);
  const barMaxH = 120;

  const downloadCsv = () => {
    const rows = [
      ['Task Name', 'Date', 'Cycles'],
      ...history.map((h) => [escapeCsv(h.name), new Date(h.date).toISOString(), h.cycles]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tomato-buddy-history-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-shell" onClick={(e) => e.stopPropagation()}>
        <div className="modal-banner">
          <span className="banner-title">stats</span>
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

          <h2 className="pomodoro-title" style={{ marginBottom: 12 }}>
            Completed sessions by month
          </h2>

          <div className="chart-box">
            <div className="chart-bars">
              {byMonth.map((c, i) => {
                const h = (c / maxCount) * barMaxH;
                return (
                  <div key={i} className="bar-col">
                    <div className="bar-value">{c || ''}</div>
                    <div
                      className="bar"
                      style={{ height: `${h}px` }}
                      title={`${MONTH_LABELS[i]}: ${c}`}
                    />
                    <div className="bar-label">{MONTH_LABELS[i]}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <h2 className="pomodoro-title" style={{ marginTop: 18, marginBottom: 8 }}>
            Completed tasks
          </h2>

          <div className="history-scroll">
            {history.length === 0 && (
              <p className="muted">No completed sessions yet — finish all 4 cycles + long break to log a task.</p>
            )}
            {history.map((h) => (
              <div key={h.id} className="history-row">
                <span className="history-name">{h.name}</span>
                <span className="history-date">{formatDate(h.date)}</span>
              </div>
            ))}
          </div>

          <div className="action-row action-row-modal">
            <button className="yellow-btn" onClick={downloadCsv} disabled={history.length === 0}>
              download csv
            </button>
            <button className="yellow-btn" onClick={onClear} disabled={history.length === 0}>
              clear
            </button>
            <button className="yellow-btn" onClick={onClose}>
              close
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

function formatDate(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function escapeCsv(s) {
  if (s == null) return '';
  const str = String(s);
  if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}
