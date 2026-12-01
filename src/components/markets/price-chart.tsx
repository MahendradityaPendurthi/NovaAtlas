"use client";

import { useEffect, useId, useRef, useState } from "react";
import { DOWN, UP, type Quote, type Range } from "@/lib/market-symbols";

const priceFmt = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const axisFmt = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const axisFmtSmall = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

function timeLabel(ms: number, range: Range, timeZone: string, long = false) {
  const opts: Intl.DateTimeFormatOptions =
    range === "1d"
      ? { hour: "numeric", minute: "2-digit" }
      : range === "5d"
        ? long
          ? { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }
          : { weekday: "short" }
        : range === "1mo"
          ? long
            ? { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }
            : { day: "numeric", month: "short" }
          : long
            ? { day: "numeric", month: "short", year: "numeric" }
            : { month: "short", year: "2-digit" };
  return new Intl.DateTimeFormat("en-IN", { ...opts, timeZone }).format(ms);
}

/** Nice round tick values between min and max. */
function ticks(min: number, max: number, count = 4) {
  const raw = (max - min) / count || 1;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw) ?? raw;
  const out: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max; v += step) out.push(v);
  return out;
}

/**
 * One series over time: a 2px line with a soft area, the starting level as a dashed reference,
 * and a crosshair + tooltip that snaps to the nearest point (pointer or arrow keys).
 */
export function PriceChart({ quote, range, label, loading }: { quote: Quote; range: Range; label: string; loading?: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(720);
  const [hover, setHover] = useState<number | null>(null);
  const gradientId = useId();

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(280, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pts = quote.points;
  const H = 300;
  const pad = { top: 16, right: 64, bottom: 28, left: 8 };
  const innerW = width - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;

  if (pts.length < 2) {
    return (
      <div ref={wrapRef} className="grid h-[300px] place-items-center text-muted">
        No chart data for this range yet.
      </div>
    );
  }

  const values = pts.map((p) => p[1]);
  const lo = Math.min(...values, quote.base);
  const hi = Math.max(...values, quote.base);
  const padV = (hi - lo) * 0.08 || hi * 0.01;
  const min = lo - padV;
  const max = hi + padV;
  // Spread points evenly by index so overnight and weekend gaps don't leave flat holes.
  const x = (i: number) => pad.left + (i / (pts.length - 1)) * innerW;
  const y = (v: number) => pad.top + (1 - (v - min) / (max - min)) * innerH;
  const line = pts.map(([, v], i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
  const area = `${line}L${x(pts.length - 1).toFixed(1)},${pad.top + innerH}L${x(0).toFixed(1)},${pad.top + innerH}Z`;
  const up = quote.price >= quote.base;
  const color = up ? UP : DOWN;
  const yTicks = ticks(min, max);
  const fmtAxis = max - min < 10 ? axisFmtSmall : axisFmt;
  const xTickIdx = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(f * (pts.length - 1)));

  const active = hover ?? null;
  const activePt = active !== null ? pts[active] : null;

  function indexAt(clientX: number) {
    const rect = wrapRef.current!.getBoundingClientRect();
    const rel = (clientX - rect.left - pad.left) / innerW;
    return Math.max(0, Math.min(pts.length - 1, Math.round(rel * (pts.length - 1))));
  }

  return (
    <div
      ref={wrapRef}
      className={`relative outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-gold/60 ${loading ? "opacity-50" : ""}`}
      tabIndex={0}
      role="img"
      aria-label={`${label} price chart. Use left and right arrow keys to read values.`}
      onPointerMove={(e) => setHover(indexAt(e.clientX))}
      onPointerLeave={() => setHover(null)}
      onBlur={() => setHover(null)}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        const cur = hover ?? pts.length - 1;
        setHover(Math.max(0, Math.min(pts.length - 1, cur + (e.key === "ArrowRight" ? 1 : -1))));
      }}
    >
      <svg width={width} height={H} className="block touch-none select-none">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.22" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* recessive grid and right-hand axis */}
        {yTicks.map((v) => (
          <g key={v}>
            <line x1={pad.left} x2={pad.left + innerW} y1={y(v)} y2={y(v)} stroke="rgb(255 255 255 / 0.06)" />
            <text x={pad.left + innerW + 10} y={y(v)} dy="0.32em" fontSize="11" fill="var(--faint)">
              {fmtAxis.format(v)}
            </text>
          </g>
        ))}
        {xTickIdx.map((i, k) => (
          <text
            key={k}
            x={x(i)}
            y={H - 8}
            fontSize="11"
            fill="var(--faint)"
            textAnchor={k === 0 ? "start" : k === xTickIdx.length - 1 ? "end" : "middle"}
          >
            {timeLabel(pts[i][0], range, quote.timezone)}
          </text>
        ))}

        {/* starting level */}
        <line x1={pad.left} x2={pad.left + innerW} y1={y(quote.base)} y2={y(quote.base)} stroke="rgb(255 255 255 / 0.28)" strokeDasharray="3 4" />
        <text x={pad.left + 4} y={y(quote.base) - 6} fontSize="11" fill="var(--muted)">
          {range === "1d" ? "Previous close" : "Start of period"}
        </text>

        <path d={area} fill={`url(#${gradientId})`} />
        <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />

        {activePt && (
          <g>
            <line x1={x(active!)} x2={x(active!)} y1={pad.top} y2={pad.top + innerH} stroke="rgb(255 255 255 / 0.35)" />
            <circle cx={x(active!)} cy={y(activePt[1])} r="5" fill={color} stroke="var(--bg)" strokeWidth="2" />
          </g>
        )}
      </svg>

      {activePt && (
        <div
          className="glass pointer-events-none absolute top-2 rounded-lg px-3 py-2 text-sm"
          style={{
            left: Math.min(Math.max(x(active!) - 80, 0), width - 170),
            background: "rgb(8 11 20 / 0.92)",
          }}
          aria-live="polite"
        >
          <p className="font-semibold text-ink tabular-nums">{priceFmt.format(activePt[1])}</p>
          <p className="mt-0.5 flex items-center gap-2 text-xs text-muted">
            <span className="inline-block h-0.5 w-3" style={{ background: color }} aria-hidden="true" />
            {label} · {timeLabel(activePt[0], range, quote.timezone, true)}
          </p>
        </div>
      )}
    </div>
  );
}
