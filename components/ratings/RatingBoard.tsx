"use client";

import { useState, useTransition } from "react";
import { rate } from "@/app/interests/ratings/actions";
import { VERDICTS, verdictFor, type VerdictKey } from "@/lib/ratings/verdict";
import type { Kind, Title } from "@/lib/ratings/types";
import { cn } from "@/lib/utils";

const TONE: Record<VerdictKey, { badge: string; button: string; on: string }> = {
  skip: {
    badge: "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:ring-rose-900",
    button: "hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/50 dark:hover:text-rose-300",
    on: "bg-rose-600 text-white dark:bg-rose-500",
  },
  timepass: {
    badge: "bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-900",
    button: "hover:bg-amber-50 hover:text-amber-800 dark:hover:bg-amber-950/50 dark:hover:text-amber-300",
    on: "bg-amber-500 text-white dark:bg-amber-500 dark:text-zinc-950",
  },
  goforit: {
    badge: "bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-900",
    button: "hover:bg-emerald-50 hover:text-emerald-800 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300",
    on: "bg-emerald-600 text-white dark:bg-emerald-500 dark:text-zinc-950",
  },
  perfection: {
    badge: "bg-purple-50 text-purple-700 ring-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:ring-purple-900",
    button: "hover:bg-purple-50 hover:text-purple-700 dark:hover:bg-purple-950/50 dark:hover:text-purple-300",
    on: "bg-purple-600 text-white dark:bg-purple-500",
  },
};

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

export function VerdictBadge({ score, small }: { score?: number; small?: boolean }) {
  const v = verdictFor(score);
  if (!v || score == null) return null;
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full font-medium ring-1 ring-inset", small ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs", TONE[v.key].badge)}>
      {v.label}
      <span className="font-mono opacity-80">{fmt(score)}</span>
    </span>
  );
}

function ScorePicker({ title, value, disabled, onPick }: { title: string; value?: number; disabled: boolean; onPick: (score: number | null) => void }) {
  return (
    <div className="flex items-end justify-between gap-x-2 sm:justify-start">
      {VERDICTS.map((v) => (
        <div key={v.key} className="flex flex-col items-center gap-1">
          <div className="flex">
            {v.scores.map((s) => {
              const on = value != null && Math.floor(value) === s;
              return (
                <button
                  key={s}
                  type="button"
                  disabled={disabled}
                  aria-pressed={on}
                  aria-label={`Rate ${title} ${s} out of 10, ${v.label}`}
                  onClick={() => onPick(on ? null : s)}
                  className={cn(
                    "h-7 w-7 rounded-md font-mono text-xs text-zinc-600 transition-colors disabled:opacity-50 dark:text-zinc-300",
                    on ? TONE[v.key].on : TONE[v.key].button,
                  )}
                >
                  {s}
                </button>
              );
            })}
          </div>
          <span className="text-[10px] uppercase tracking-wider text-zinc-400">{v.label}</span>
        </div>
      ))}
    </div>
  );
}

function Row({ item, canRate }: { item: Title; canRate: boolean }) {
  const [mine, setMine] = useState(item.mine);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();

  const pick = (score: number | null) => {
    const before = mine;
    setMine(score ?? undefined);
    setError(undefined);
    start(async () => {
      const res = await rate(item.kind, item.id, score);
      if (!res.ok) {
        setMine(before);
        setError(res.error);
      }
    });
  };

  return (
    <li className="py-4">
      <div className="flex gap-4">
      {item.imageUrl ? (
        // Plain img keeps Vercel image optimisation quota free; posters are already sized by TMDB/AniList.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.imageUrl} alt="" loading="lazy" className="h-[96px] w-16 flex-none rounded-md bg-zinc-100 object-cover dark:bg-zinc-900" />
      ) : (
        <div className="h-[96px] w-16 flex-none rounded-md bg-zinc-100 dark:bg-zinc-900" />
      )}
      <div className="min-w-0 flex-1 space-y-2">
        <div>
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="font-semibold tracking-tight text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100">
            {item.title}
          </a>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {[item.year, item.community ? `${item.kind === "anime" ? "AniList" : "TMDB"} ${fmt(item.community)} · ${verdictFor(item.community)?.label}` : null]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        {mine ? (
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <span>My verdict</span>
            <VerdictBadge score={mine} />
          </div>
        ) : (
          !canRate && item.status === "CURRENT" && <p className="text-xs text-zinc-500">Watching now</p>
        )}
      </div>
      </div>
      {canRate && (
        <div className="mt-3 sm:pl-20">
          <ScorePicker title={item.title} value={mine} disabled={pending} onPick={pick} />
        </div>
      )}
      {error && <p role="alert" className="mt-2 text-xs text-rose-600 sm:pl-20 dark:text-rose-400">{error}</p>}
    </li>
  );
}

export function RatingBoard({ kind, items, canRate, empty }: { kind: Kind; items: Title[]; canRate: boolean; empty: string }) {
  const [hideRated, setHideRated] = useState(false);
  const shown = hideRated ? items.filter((i) => !i.mine) : items;

  if (items.length === 0) return <p className="py-12 text-center text-sm text-zinc-500">{empty}</p>;

  return (
    <div className="space-y-3">
      {canRate && (
        <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
          <input type="checkbox" checked={hideRated} onChange={(e) => setHideRated(e.target.checked)} className="accent-purple-600" />
          Hide what I&apos;ve rated
        </label>
      )}
      <ul className="grid divide-y divide-zinc-200 lg:grid-cols-2 lg:gap-x-10 lg:divide-y-0 dark:divide-zinc-800 [&>li]:lg:border-b [&>li]:lg:border-zinc-200 dark:[&>li]:lg:border-zinc-800">
        {shown.map((item) => (
          <Row key={`${kind}-${item.id}`} item={item} canRate={canRate} />
        ))}
      </ul>
    </div>
  );
}
