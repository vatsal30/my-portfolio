"use client";

import { useEffect, useRef, useState } from "react";
import { formatINRCompact } from "@/lib/finance/format";

const H = 260;
const PAD = { top: 12, right: 12, bottom: 28, left: 64 };
const innerH = H - PAD.top - PAD.bottom;

/**
 * Match the SVG's coordinate width to its rendered width, so axis labels stay
 * at their real 11px on a phone instead of shrinking with the viewBox.
 */
function useChartWidth(fallback = 640) {
  const ref = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      if (w > 0) setWidth(Math.max(280, Math.min(960, w)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, W: width, innerW: width - PAD.left - PAD.right };
}

export interface Series {
  name: string;
  /** Tailwind fill/stroke classes, theme-aware. */
  fillClass: string;
  strokeClass?: string;
  swatchClass: string;
}

/** Round the axis max up to a "nice" number so gridlines read cleanly. */
function niceMax(v: number): number {
  if (!(v > 0) || !Number.isFinite(v)) return 1;
  const exp = Math.pow(10, Math.floor(Math.log10(v)));
  const f = v / exp;
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return nice * exp;
}

/** Label every Nth point so x-axis labels (about 36px each) never overlap. */
function xTickEvery(n: number, innerW: number): number {
  const fit = Math.max(1, Math.floor(innerW / 36));
  for (const step of [1, 2, 5, 10, 20]) if (Math.ceil(n / step) <= fit) return step;
  return 25;
}

function Grid({ max, W }: { max: number; W: number }) {
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  return (
    <g aria-hidden="true">
      {ticks.map((t) => {
        const y = PAD.top + innerH - t * innerH;
        return (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y} y2={y} className="stroke-zinc-200 dark:stroke-zinc-800" strokeDasharray={t === 0 ? undefined : "3 4"} />
            <text x={PAD.left - 8} y={y + 4} textAnchor="end" className="fill-zinc-500 dark:fill-zinc-400 text-[11px] font-mono">
              {formatINRCompact(max * t)}
            </text>
          </g>
        );
      })}
    </g>
  );
}

export function Legend({ series }: { series: Series[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400" aria-hidden="true">
      {series.map((s) => (
        <li key={s.name} className="flex items-center gap-2">
          <span className={`inline-block h-2.5 w-2.5 rounded-sm ${s.swatchClass}`} />
          {s.name}
        </li>
      ))}
    </ul>
  );
}

interface StackedBarChartProps {
  /** One bar per point; `values` stack bottom-up in `series` order. */
  data: { label: string; values: number[] }[];
  series: Series[];
  title: string;
  /** One-sentence summary read by screen readers. */
  summary: string;
}

/** Lightweight responsive SVG stacked bar chart (no chart library). */
export function StackedBarChart({ data, series, title, summary }: StackedBarChartProps) {
  const { ref, W, innerW } = useChartWidth();
  if (data.length === 0) return null;
  const max = niceMax(Math.max(...data.map((d) => d.values.reduce((a, b) => a + Math.max(b, 0), 0))));
  const slot = innerW / data.length;
  const barW = Math.max(2, Math.min(28, slot * 0.7));
  const every = xTickEvery(data.length, innerW);

  return (
    <figure ref={ref} className="space-y-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={`${title}. ${summary}`}>
        <Grid max={max} W={W} />
        {data.map((d, i) => {
          const x = PAD.left + i * slot + (slot - barW) / 2;
          let acc = 0;
          return (
            <g key={d.label}>
              <title>{`${d.label}: ${d.values.map((v, j) => `${series[j].name} ${formatINRCompact(v)}`).join(", ")}`}</title>
              {d.values.map((v, j) => {
                const h = (Math.max(v, 0) / max) * innerH;
                const y = PAD.top + innerH - acc - h;
                acc += h;
                return <rect key={j} x={x} y={y} width={barW} height={h} rx={Math.min(3, barW / 3)} className={series[j].fillClass} />;
              })}
              {(i + 1) % every === 0 || i === 0 ? (
                <text x={x + barW / 2} y={H - 8} textAnchor="middle" className="fill-zinc-500 dark:fill-zinc-400 text-[11px] font-mono" aria-hidden="true">
                  {d.label}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <figcaption className="flex flex-wrap items-center justify-between gap-2">
        <Legend series={series} />
      </figcaption>
    </figure>
  );
}

interface LineChartProps {
  labels: string[];
  /** Each line's values, aligned with `labels`. The first line gets a soft area fill. */
  lines: { series: Series; values: number[] }[];
  title: string;
  summary: string;
}

/** Lightweight responsive SVG line chart (no chart library). */
export function LineChart({ labels, lines, title, summary }: LineChartProps) {
  const { ref, W, innerW } = useChartWidth();
  if (labels.length === 0) return null;
  const max = niceMax(Math.max(...lines.flatMap((l) => l.values.filter(Number.isFinite))));
  const n = labels.length;
  const xAt = (i: number) => PAD.left + (n === 1 ? innerW / 2 : (i / (n - 1)) * innerW);
  const yAt = (v: number) => PAD.top + innerH - (Math.max(v, 0) / max) * innerH;
  const every = xTickEvery(n, innerW);

  return (
    <figure ref={ref} className="space-y-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={`${title}. ${summary}`}>
        <Grid max={max} W={W} />
        {lines.map((l, li) => {
          const pts = l.values.map((v, i) => `${xAt(i).toFixed(1)},${yAt(v).toFixed(1)}`).join(" ");
          const area = `M ${xAt(0)},${yAt(0)} L ${pts.replaceAll(" ", " L ")} L ${xAt(n - 1)},${PAD.top + innerH} L ${xAt(0)},${PAD.top + innerH} Z`;
          return (
            <g key={l.series.name}>
              {li === 0 && <path d={area} className={l.series.fillClass} opacity={0.18} />}
              <polyline points={pts} fill="none" strokeWidth={2.25} strokeLinejoin="round" strokeLinecap="round" className={l.series.strokeClass} />
            </g>
          );
        })}
        {labels.map((label, i) =>
          (i + 1) % every === 0 || i === 0 ? (
            <text key={label} x={xAt(i)} y={H - 8} textAnchor="middle" className="fill-zinc-500 dark:fill-zinc-400 text-[11px] font-mono" aria-hidden="true">
              {label}
            </text>
          ) : null,
        )}
      </svg>
      <figcaption>
        <Legend series={lines.map((l) => l.series)} />
      </figcaption>
    </figure>
  );
}

export const SERIES = {
  invested: {
    name: "Invested",
    fillClass: "fill-zinc-300 dark:fill-zinc-700",
    swatchClass: "bg-zinc-300 dark:bg-zinc-700",
  },
  gains: {
    name: "Gains",
    fillClass: "fill-purple-500 dark:fill-purple-400",
    swatchClass: "bg-purple-500 dark:bg-purple-400",
  },
  nominal: {
    name: "Balance (nominal)",
    fillClass: "fill-purple-500",
    strokeClass: "stroke-purple-600 dark:stroke-purple-400",
    swatchClass: "bg-purple-500",
  },
  today: {
    name: "Balance in today's money",
    fillClass: "fill-zinc-400",
    strokeClass: "stroke-zinc-400 dark:stroke-zinc-500",
    swatchClass: "bg-zinc-400 dark:bg-zinc-500",
  },
  balanceBase: {
    name: "Balance, regular EMI",
    fillClass: "fill-zinc-400",
    strokeClass: "stroke-zinc-400 dark:stroke-zinc-500",
    swatchClass: "bg-zinc-400 dark:bg-zinc-500",
  },
  balanceExtra: {
    name: "Balance, with extra payment",
    fillClass: "fill-purple-500",
    strokeClass: "stroke-purple-600 dark:stroke-purple-400",
    swatchClass: "bg-purple-500",
  },
  buy: {
    name: "Buy: home equity + investments",
    fillClass: "fill-purple-500",
    strokeClass: "stroke-purple-600 dark:stroke-purple-400",
    swatchClass: "bg-purple-500",
  },
  rent: {
    name: "Rent and invest the difference",
    fillClass: "fill-emerald-500",
    strokeClass: "stroke-emerald-600 dark:stroke-emerald-400",
    swatchClass: "bg-emerald-500",
  },
} satisfies Record<string, Series>;
