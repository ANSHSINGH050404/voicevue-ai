"use client";

/**
 * Lightweight SVG sparkline for score history (no chart library).
 */
export default function ScoreSparkline({ points = [], height = 80, className = "" }) {
  if (!points.length) {
    return (
      <div
        className={`flex items-center justify-center text-sm text-gray-500 border border-white/10 rounded-xl ${className}`}
        style={{ height }}
      >
        Complete a mock to see your progress chart
      </div>
    );
  }

  const width = 320;
  const pad = 8;
  const scores = points.map((p) => p.score);
  const min = Math.min(...scores, 0);
  const max = Math.max(...scores, 100);
  const range = Math.max(max - min, 1);

  const coords = scores.map((s, i) => {
    const x =
      pad + (i * (width - pad * 2)) / Math.max(scores.length - 1, 1);
    const y = height - pad - ((s - min) / range) * (height - pad * 2);
    return `${x},${y}`;
  });

  const last = scores[scores.length - 1];

  return (
    <div className={className}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto"
        role="img"
        aria-label="Score progress chart"
      >
        <defs>
          <linearGradient id="spark" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
        </defs>
        <polyline
          fill="none"
          stroke="url(#spark)"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={coords.join(" ")}
        />
        {coords.map((c, i) => {
          const [x, y] = c.split(",");
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={i === coords.length - 1 ? 5 : 3}
              fill={i === coords.length - 1 ? "#ec4899" : "#a855f7"}
            />
          );
        })}
      </svg>
      <p className="text-xs text-gray-400 mt-1">
        Last score: <span className="text-white font-medium">{last}</span> ·{" "}
        {points.length} sessions
      </p>
    </div>
  );
}
