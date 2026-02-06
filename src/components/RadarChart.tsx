import type { EvaluationAxis } from '../types';

interface Props {
  axes: EvaluationAxis[];
  size?: number;
}

export default function RadarChart({ axes, size = 280 }: Props) {
  const center = size / 2;
  const radius = size / 2 - 40;
  const levels = 5;
  const angleStep = (2 * Math.PI) / axes.length;
  // Start from top (−π/2)
  const startAngle = -Math.PI / 2;

  function polarToCartesian(angle: number, r: number) {
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  }

  // Grid lines (pentagons)
  const gridPaths = Array.from({ length: levels }, (_, level) => {
    const r = (radius * (level + 1)) / levels;
    const points = axes.map((_, i) => {
      const p = polarToCartesian(startAngle + i * angleStep, r);
      return `${p.x},${p.y}`;
    });
    return `M${points.join('L')}Z`;
  });

  // Data polygon
  const dataPoints = axes.map((axis, i) => {
    const ratio = axis.score / axis.maxScore;
    const r = radius * ratio;
    return polarToCartesian(startAngle + i * angleStep, r);
  });
  const dataPath = `M${dataPoints.map((p) => `${p.x},${p.y}`).join('L')}Z`;

  // Axis lines
  const axisLines = axes.map((_, i) => {
    const p = polarToCartesian(startAngle + i * angleStep, radius);
    return { x1: center, y1: center, x2: p.x, y2: p.y };
  });

  // Labels
  const labels = axes.map((axis, i) => {
    const p = polarToCartesian(startAngle + i * angleStep, radius + 22);
    return { ...p, label: axis.label, score: axis.score };
  });

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      className="mx-auto"
    >
      {/* Grid */}
      {gridPaths.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={1}
        />
      ))}

      {/* Axis lines */}
      {axisLines.map((line, i) => (
        <line
          key={i}
          x1={line.x1}
          y1={line.y1}
          x2={line.x2}
          y2={line.y2}
          stroke="#e2e8f0"
          strokeWidth={1}
        />
      ))}

      {/* Data area */}
      <path d={dataPath} fill="rgba(59, 130, 246, 0.15)" stroke="#3b82f6" strokeWidth={2} />

      {/* Data points */}
      {dataPoints.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={4} fill="#3b82f6" />
      ))}

      {/* Labels */}
      {labels.map((l, i) => (
        <text
          key={i}
          x={l.x}
          y={l.y}
          textAnchor="middle"
          dominantBaseline="central"
          className="text-[10px] fill-slate-600 font-medium"
        >
          <tspan x={l.x} dy="-0.3em">
            {l.label}
          </tspan>
          <tspan x={l.x} dy="1.2em" className="fill-primary-600 font-bold text-[11px]">
            {l.score}/{axes[i].maxScore}
          </tspan>
        </text>
      ))}
    </svg>
  );
}
