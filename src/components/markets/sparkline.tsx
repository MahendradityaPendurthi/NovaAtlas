import { DOWN, UP } from "@/lib/market-symbols";

/** A tiny trend line. The dashed line is the starting level (yesterday's close for 1D). */
export function Sparkline({ points, base, className = "" }: { points: [number, number][]; base: number; className?: string }) {
  if (points.length < 2) return <div className={className} aria-hidden="true" />;
  const W = 120;
  const H = 36;
  const values = points.map((p) => p[1]);
  const min = Math.min(...values, base);
  const max = Math.max(...values, base);
  const span = max - min || 1;
  const t0 = points[0][0];
  const t1 = points[points.length - 1][0];
  const x = (t: number) => ((t - t0) / (t1 - t0 || 1)) * (W - 2) + 1;
  const y = (v: number) => H - 2 - ((v - min) / span) * (H - 4);
  const d = points.map(([t, v], i) => `${i ? "L" : "M"}${x(t).toFixed(1)},${y(v).toFixed(1)}`).join("");
  const color = values[values.length - 1] >= base ? UP : DOWN;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={className} aria-hidden="true">
      <line x1="0" x2={W} y1={y(base)} y2={y(base)} stroke="rgb(255 255 255 / 0.18)" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
      <path d={d} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
