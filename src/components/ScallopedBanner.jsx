export default function ScallopedBanner({ title }) {
  // Generate a scalloped bottom edge (semicircle arcs)
  const arcs = 36;
  const w = 1440;
  const arcW = w / arcs;
  const r = arcW / 2;
  let d = `M0 0 L${w} 0 L${w} 40 `;
  for (let i = arcs - 1; i >= 0; i--) {
    const cx = i * arcW + r;
    // semi-circle going down
    d += `L${cx + r} 40 A${r} ${r} 0 0 1 ${cx - r} 40 `;
  }
  d += 'L0 40 Z';

  return (
    <header className="banner" aria-label="tomato buddy banner">
      <div className="banner-bg">
        <span className="banner-title">{title}</span>
      </div>
      <svg
        className="banner-scallop"
        viewBox={`0 0 ${w} 80`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d={d} fill="var(--banner-red)" />
      </svg>
    </header>
  );
}
