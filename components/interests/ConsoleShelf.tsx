"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Disc3, Gamepad2, Clapperboard, Tv } from "lucide-react";
import type { MediaItem } from "@/components/MediaGrid";
import { cn } from "@/lib/utils";

export interface Shelf {
  id: string;
  label: string;
  verb: string;
  items: MediaItem[];
}

const ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  music: Disc3,
  anime: Tv,
  movies: Clapperboard,
  games: Gamepad2,
};

/**
 * A console home screen for what I'm into: pick a shelf, move along the tiles with the
 * arrow keys or a click, and the selected cover fills the backdrop.
 */
export function ConsoleShelf({ shelves }: { shelves: Shelf[] }) {
  const firstFilled = Math.max(0, shelves.findIndex((s) => s.items.length > 0));
  const [shelfIndex, setShelfIndex] = useState(firstFilled);
  const [itemIndex, setItemIndex] = useState(0);
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tick = () =>
      setTime(new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  const shelf = shelves[shelfIndex];
  const items = shelf?.items ?? [];
  const current = items[Math.min(itemIndex, items.length - 1)];

  const selectShelf = (i: number) => {
    setShelfIndex(i);
    setItemIndex(0);
  };

  const move = (to: number) => {
    if (items.length === 0) return;
    const next = (to + items.length) % items.length;
    setItemIndex(next);
    const el = tileRefs.current[next];
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  };

  const onRowKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      move(itemIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      move(itemIndex - 1);
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      selectShelf((shelfIndex + (e.key === "ArrowDown" ? 1 : -1) + shelves.length) % shelves.length);
    }
  };

  return (
    <section
      aria-label="What I'm listening to, watching and playing"
      className="relative isolate overflow-hidden rounded-[2rem] border border-zinc-800 bg-zinc-950 text-zinc-100 shadow-2xl shadow-purple-950/20"
    >
      {/* Backdrop: the selected cover, blurred */}
      {current?.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={current.imageUrl}
          src={current.imageUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 -z-10 h-full w-full scale-125 object-cover opacity-50 blur-3xl saturate-150 motion-safe:animate-[shelf-fade_600ms_ease-out]"
        />
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-zinc-950/40 via-zinc-950/70 to-zinc-950" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,rgba(168,85,247,0.25),transparent_55%)]" />

      {/* Top bar */}
      <div className="flex items-center justify-between gap-4 px-5 pt-5 md:px-8 md:pt-7">
        <div role="tablist" aria-label="Shelves" className="flex gap-1 overflow-x-auto">
          {shelves.map((s, i) => {
            const Icon = ICONS[s.id] ?? Disc3;
            const active = i === shelfIndex;
            return (
              <button
                key={s.id}
                role="tab"
                aria-selected={active}
                aria-controls="shelf-panel"
                onClick={() => selectShelf(i)}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                  active ? "bg-white text-zinc-950" : "text-zinc-300 hover:bg-white/10",
                )}
              >
                <Icon size={15} />
                {s.label}
                <span className={cn("text-xs", active ? "text-zinc-500" : "text-zinc-500")}>{s.items.length}</span>
              </button>
            );
          })}
        </div>
        <span className="hidden shrink-0 font-mono text-sm tabular-nums text-zinc-400 sm:block" aria-label="Time in Pune">
          {time ?? "--:--"} <span className="text-zinc-600">IST</span>
        </span>
      </div>

      <div id="shelf-panel" role="tabpanel" aria-label={shelf?.label} className="pb-8 md:pb-10">
        {items.length === 0 ? (
          <p className="px-5 py-24 text-center text-sm text-zinc-400 md:px-8">This shelf couldn&apos;t be loaded right now.</p>
        ) : (
          <>
            {/* Tile row */}
            <div
              onKeyDown={onRowKey}
              className="no-scrollbar flex items-end gap-3 overflow-x-auto scroll-smooth px-5 pb-4 pt-10 md:gap-4 md:px-8 md:pt-14"
            >
              {items.map((item, i) => {
                const active = i === itemIndex;
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      tileRefs.current[i] = el;
                    }}
                    type="button"
                    tabIndex={active ? 0 : -1}
                    aria-pressed={active}
                    aria-label={item.title}
                    onClick={() => setItemIndex(i)}
                    onFocus={() => setItemIndex(i)}
                    className={cn(
                      "relative shrink-0 overflow-hidden rounded-2xl bg-zinc-800 outline-none transition-all duration-300 ease-out",
                      active
                        ? "h-36 w-36 ring-2 ring-white ring-offset-4 ring-offset-zinc-950 md:h-44 md:w-44"
                        : "h-24 w-24 opacity-70 hover:opacity-100 md:h-28 md:w-28",
                    )}
                  >
                    {item.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.imageUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center p-2 text-center text-xs text-zinc-400">{item.title}</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Details of the selected tile */}
            {current && (
              <div key={`${shelf.id}-${current.id}`} className="mt-4 grid gap-6 px-5 motion-safe:animate-[shelf-rise_400ms_ease-out] md:mt-6 md:grid-cols-[1fr_auto] md:items-end md:px-8">
                <div className="min-w-0">
                  <p className="font-mono text-xs uppercase tracking-[0.25em] text-purple-300">{shelf.verb}</p>
                  <h3 className="mt-2 text-3xl font-semibold leading-tight tracking-tight md:text-5xl">{current.title}</h3>
                  <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-300">
                    {current.subtitle && <span>{current.subtitle}</span>}
                    {current.duration && <span className="text-zinc-500">· {current.duration}</span>}
                    {current.rating != null && current.rating !== "" && (
                      <span className="rounded-full border border-white/20 px-2 py-0.5 text-xs">{current.rating}</span>
                    )}
                  </p>
                </div>
                {current.url && (
                  <a
                    href={current.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-transform hover:scale-[1.03]"
                  >
                    Open <ArrowUpRight size={16} />
                  </a>
                )}
              </div>
            )}

            <p className="mt-8 hidden px-8 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500 md:block">
              ← → to browse · ↑ ↓ to switch shelf
            </p>
          </>
        )}
      </div>

      <style>{`
        @keyframes shelf-fade { from { opacity: 0 } to { opacity: .5 } }
        @keyframes shelf-rise { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
        .no-scrollbar::-webkit-scrollbar { display: none } .no-scrollbar { scrollbar-width: none }
      `}</style>
    </section>
  );
}
