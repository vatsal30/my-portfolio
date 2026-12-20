"use client";

import { useState } from "react";
import type { Category, LogEntry, MusicPeriod } from "@/lib/interests";
import { CATEGORY_LABEL } from "@/lib/interests";
import { cn } from "@/lib/utils";

const TABS: Category[] = ["music", "anime", "movies", "games"];

function monthLabel(date?: string) {
  if (!date) return "Lately";
  const [y, m] = date.split("-").map(Number);
  return new Date(y, (m || 1) - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

function Thumb({ src }: { src?: string }) {
  return (
    <span className="h-10 w-10 shrink-0 overflow-hidden rounded-md bg-zinc-200 dark:bg-zinc-800">
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
      )}
    </span>
  );
}

function Title({ entry }: { entry: { title: string; url?: string } }) {
  return entry.url ? (
    <a href={entry.url} target="_blank" rel="noopener noreferrer" className="font-medium text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100">
      {entry.title}
    </a>
  ) : (
    <span className="font-medium text-zinc-900 dark:text-zinc-100">{entry.title}</span>
  );
}

/**
 * A changelog per category, written like release notes: grouped by month, newest first.
 * Music has no dates from Spotify, so it shows the top tracks for three time windows.
 */
export function Changelog({ music, log }: { music: MusicPeriod[]; log: LogEntry[] }) {
  const [tab, setTab] = useState<Category>("music");
  const entries = log.filter((e) => e.category === tab);
  const groups: { label: string; items: LogEntry[] }[] = [];
  for (const e of entries) {
    const label = monthLabel(e.date);
    const last = groups[groups.length - 1];
    if (last?.label === label) last.items.push(e);
    else groups.push({ label, items: [e] });
  }

  return (
    <div>
      <div role="tablist" aria-label="Changelog category" className="mb-8 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
              tab === t
                ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                : "border-zinc-300 text-zinc-700 hover:border-zinc-500 dark:border-zinc-700 dark:text-zinc-300",
            )}
          >
            {CATEGORY_LABEL[t]}
          </button>
        ))}
      </div>

      <div role="tabpanel">
        {tab === "music" && (
          <div className="grid gap-10 md:grid-cols-3">
            {music.map((p) => (
              <section key={p.label} aria-label={p.label}>
                <h3 className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">{p.label}</h3>
                {p.tracks.length === 0 ? (
                  <p className="text-sm text-zinc-500">Couldn&apos;t load this right now.</p>
                ) : (
                  <ol className="space-y-3">
                    {p.tracks.map((t, i) => (
                      <li key={t.id} className="flex items-center gap-3">
                        <span className="w-4 font-mono text-xs text-zinc-400">{i + 1}</span>
                        <Thumb src={t.imageUrl} />
                        <span className="min-w-0 text-sm">
                          <span className="block truncate"><Title entry={t} /></span>
                          <span className="block truncate text-xs text-zinc-500">{t.subtitle}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            ))}
          </div>
        )}

        {(tab !== "music" || entries.length > 0) && (
          <div className={cn(tab === "music" && "mt-12 border-t border-zinc-200 pt-8 dark:border-zinc-800")}>
            {groups.length === 0 ? (
              <p className="text-sm text-zinc-500">Nothing logged here yet.</p>
            ) : (
              <ol className="space-y-10">
                {groups.map((g) => (
                  <li key={g.label} className="grid gap-4 md:grid-cols-[10rem_1fr]">
                    <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500 md:pt-3">{g.label}</h3>
                    <ul className="divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
                      {g.items.map((e, i) => (
                        <li key={`${e.title}-${i}`} className="flex items-center gap-4 py-3">
                          <Thumb src={e.imageUrl} />
                          <div className="min-w-0 flex-1 text-sm">
                            {e.verb && (
                              <span className="mr-2 rounded border border-zinc-300 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
                                {e.verb}
                              </span>
                            )}
                            <Title entry={e} />
                          </div>
                          {e.detail && <span className="shrink-0 text-xs text-zinc-500">{e.detail}</span>}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
