"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import type { NoteMeta } from "@/lib/github";
import { cn } from "@/lib/utils";
import { layoutConstellation, MAP_H, MAP_W } from "./constellation";

/**
 * The digital garden as a night sky: every published note is a star grouped around its
 * topic. Search and topic filters light up matching stars and narrow the list below.
 */
export function NotesExplorer({ notes }: { notes: NoteMeta[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const { hubs, stars } = useMemo(() => layoutConstellation(notes), [notes]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return new Set(
      notes
        .filter((n) => (!topic || n.category === topic) && (!q || n.title.toLowerCase().includes(q) || (n.tags?.some((t) => t.toLowerCase().includes(q)) ?? false)))
        .map((n) => n.slug),
    );
  }, [notes, query, topic]);

  const filtering = query.trim() !== "" || topic !== null;
  const list = notes.filter((n) => matches.has(n.slug));
  const hoveredStar = stars.find((s) => s.slug === hovered);

  if (notes.length === 0) {
    return (
      <p className="border-y border-dashed border-zinc-300 py-12 text-center text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
        The notes couldn&apos;t be loaded right now.
      </p>
    );
  }

  return (
    <div className="space-y-10">
      {/* The sky */}
      <figure className="relative hidden md:block overflow-hidden rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-[radial-gradient(ellipse_at_center,#f5f3ff_0%,#fafafa_70%)] dark:bg-[radial-gradient(ellipse_at_center,#1b1430_0%,#09090b_70%)]">
        <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="block h-auto w-full" role="img" aria-label={`Map of ${notes.length} notes grouped into ${hubs.length} topics`}>
          {/* Threads from each star to its topic */}
          <g className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth="0.6">
            {stars.map((s) => {
              const hub = hubs.find((h) => h.topic === s.topic)!;
              const lit = !filtering || matches.has(s.slug);
              return <line key={`l-${s.slug}`} x1={hub.x} y1={hub.y} x2={s.x} y2={s.y} opacity={lit ? 0.55 : 0.08} />;
            })}
          </g>

          {/* Stars */}
          {stars.map((s, i) => {
            const lit = !filtering || matches.has(s.slug);
            const isHover = hovered === s.slug;
            return (
              <a
                key={s.slug}
                href={`/notes/${s.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  router.push(`/notes/${s.slug}`);
                }}
                onMouseEnter={() => setHovered(s.slug)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(s.slug)}
                onBlur={() => setHovered(null)}
                aria-label={s.title}
              >
                <circle cx={s.x} cy={s.y} r={12} fill="transparent" />
                <circle
                  cx={s.x}
                  cy={s.y}
                  r={isHover ? 5 : filtering && lit ? 3.6 : 2.6}
                  className={cn(
                    "transition-all duration-300",
                    lit ? "fill-purple-600 dark:fill-purple-300" : "fill-zinc-300 dark:fill-zinc-700",
                    lit && !isHover && "motion-safe:animate-[twinkle_4s_ease-in-out_infinite]",
                  )}
                  style={{ animationDelay: `${(i % 13) * 0.31}s` }}
                />
              </a>
            );
          })}

          {/* Topic hubs */}
          {hubs.map((h) => {
            const active = topic === h.topic;
            return (
              <g
                key={h.topic}
                className="cursor-pointer"
                onClick={() => setTopic(active ? null : h.topic)}
                role="button"
                tabIndex={0}
                aria-pressed={active}
                aria-label={`${h.topic}, ${h.count} notes`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setTopic(active ? null : h.topic);
                  }
                }}
              >
                <circle cx={h.x} cy={h.y} r={h.r + 6} className="fill-purple-500/10" />
                <circle cx={h.x} cy={h.y} r={h.r} className={active ? "fill-purple-700 dark:fill-purple-200" : "fill-zinc-900 dark:fill-zinc-100"} />
                <text
                  x={h.x}
                  y={Math.max(18, h.y - h.spread - 10)}
                  textAnchor="middle"
                  className="fill-zinc-900 stroke-zinc-50 dark:fill-zinc-100 dark:stroke-zinc-950 font-sans"
                  strokeWidth={4}
                  paintOrder="stroke"
                  fontSize="15"
                  fontWeight={600}
                >
                  {h.topic}
                  <tspan className="fill-zinc-500 font-mono" fontSize="11" fontWeight={400} dx={6}>
                    {h.count}
                  </tspan>
                </text>
                <text x={h.x} y={h.y - h.r - 10 + 15} textAnchor="middle" className="fill-zinc-500 font-mono" fontSize="10.5">
                  {h.count}
                </text>
              </g>
            );
          })}

          {/* Hover label */}
          {hoveredStar && (
            <g pointerEvents="none">
              <rect
                x={Math.min(hoveredStar.x + 10, MAP_W - 290)}
                y={hoveredStar.y - 30}
                width={280}
                height={24}
                rx={6}
                className="fill-white dark:fill-zinc-900 stroke-zinc-200 dark:stroke-zinc-700"
              />
              <text x={Math.min(hoveredStar.x + 20, MAP_W - 280)} y={hoveredStar.y - 14} className="fill-zinc-900 dark:fill-zinc-100" fontSize="12">
                {hoveredStar.title.length > 40 ? `${hoveredStar.title.slice(0, 39)}…` : hoveredStar.title}
              </text>
            </g>
          )}
        </svg>
        <figcaption className="pointer-events-none absolute bottom-4 left-5 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
          {notes.length} notes · {hubs.length} topics · click a topic or a star
        </figcaption>
        <style>{`@keyframes twinkle { 0%,100% { opacity: 1 } 50% { opacity: .45 } }`}</style>
      </figure>

      {/* Controls */}
      <div className="space-y-4">
        <div className="relative">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-zinc-400" />
          <label htmlFor="notes-search" className="sr-only">
            Search notes
          </label>
          <input
            id="notes-search"
            ref={searchRef}
            type="search"
            placeholder="Search notes"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full border-0 border-b border-zinc-300 bg-transparent py-3 pl-7 pr-12 text-zinc-900 placeholder:text-zinc-400 focus:border-purple-600 focus:outline-none focus:ring-0 dark:border-zinc-700 dark:text-zinc-100 dark:focus:border-purple-300"
          />
          <kbd className="pointer-events-none absolute right-0 top-1/2 hidden -translate-y-1/2 rounded border border-zinc-300 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:border-zinc-700 sm:inline">⌘K</kbd>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
          {[{ topic: null as string | null, count: notes.length, label: "All" }, ...hubs.map((h) => ({ topic: h.topic as string | null, count: h.count, label: h.topic }))].map((t) => {
            const active = topic === t.topic;
            return (
              <button
                key={t.label}
                type="button"
                aria-pressed={active}
                onClick={() => setTopic(t.topic)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  active
                    ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                    : "border-zinc-300 text-zinc-700 hover:border-zinc-500 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-500",
                )}
              >
                {t.label} <span className="opacity-60">{t.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* List */}
      <div>
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-zinc-500" aria-live="polite">
          {list.length} {list.length === 1 ? "note" : "notes"}
          {topic && ` in ${topic}`}
        </p>
        {list.length > 0 ? (
          <ol className="border-t border-zinc-200 dark:border-zinc-800">
            {list.map((note) => (
              <li key={note.slug} className="border-b border-zinc-200 dark:border-zinc-800">
                <Link
                  href={`/notes/${note.slug}`}
                  onMouseEnter={() => setHovered(note.slug)}
                  onMouseLeave={() => setHovered(null)}
                  className="group grid grid-cols-[1fr_auto] gap-x-4 py-4"
                >
                  <span className="font-medium text-zinc-900 transition-colors group-hover:text-purple-700 dark:text-zinc-100 dark:group-hover:text-purple-300">{note.title}</span>
                  <span className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">{note.category}</span>
                  {note.excerpt && <span className="col-span-2 mt-1 line-clamp-1 text-sm text-zinc-600 dark:text-zinc-400">{note.excerpt}</span>}
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p className="border-y border-dashed border-zinc-300 py-10 text-center text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">No notes match that search or topic.</p>
        )}
      </div>
    </div>
  );
}
