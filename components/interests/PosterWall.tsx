"use client";

import { useState } from "react";
import type { InterestShelf } from "@/lib/interests";
import { cn } from "@/lib/utils";

/**
 * Option A, "Poster wall": everything in one quiet grid of covers, filtered by kind.
 * Titles sit under each cover, so it reads well on a phone without hover.
 */
export function PosterWall({ shelves }: { shelves: InterestShelf[] }) {
  const [filter, setFilter] = useState<string>("all");
  const items = shelves.flatMap((s) => s.items.map((item) => ({ ...item, kind: s.id, kindLabel: s.label, verb: s.verb })));
  const shown = filter === "all" ? items : items.filter((i) => i.kind === filter);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by kind">
        {[{ id: "all", label: "Everything", count: items.length }, ...shelves.map((s) => ({ id: s.id, label: s.label, count: s.items.length }))].map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
              filter === f.id
                ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                : "border-zinc-300 text-zinc-700 hover:border-zinc-500 dark:border-zinc-700 dark:text-zinc-300",
            )}
          >
            {f.label} <span className="opacity-50">{f.count}</span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="border-y border-dashed border-zinc-300 py-12 text-center text-sm text-zinc-500 dark:border-zinc-700">Nothing to show here right now.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {shown.map((item) => {
            const Tag = item.url ? "a" : "div";
            return (
              <li key={`${item.kind}-${item.id}`}>
                <Tag
                  {...(item.url ? { href: item.url, target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group block"
                >
                  <div className={cn("overflow-hidden rounded-xl bg-zinc-200 dark:bg-zinc-800", item.kind === "music" ? "aspect-square" : "aspect-[2/3]")}>
                    {item.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.imageUrl} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                    )}
                  </div>
                  <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-purple-700 dark:text-purple-300">{item.verb}</p>
                  <p className="mt-1 line-clamp-2 text-sm font-medium leading-snug text-zinc-900 dark:text-zinc-100">{item.title}</p>
                  {item.subtitle && <p className="mt-0.5 line-clamp-1 text-xs text-zinc-500">{item.subtitle}</p>}
                </Tag>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
