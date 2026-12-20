import Image from "next/image";
import { Gamepad2, Camera, Coffee, BookOpen, Server, Music, Trophy, Ticket, Sprout, Wrench, Swords, Tv, Clapperboard, Disc3 } from "lucide-react";
import type { InterestShelf, GearItem, Achievement } from "@/lib/interests";
import type { MediaItem } from "@/components/MediaGrid";
import { NowPlayingStatus } from "./NowPlayingStatus";
import { cn } from "@/lib/utils";

const GEAR_ICONS = { console: Gamepad2, camera: Camera, coffee: Coffee, books: BookOpen, server: Server, music: Music } as const;
const ACH_ICONS: Record<string, typeof Trophy> = { ticket: Ticket, trophy: Trophy, sprout: Sprout, wrench: Wrench, swords: Swords };

/** Small corner brackets that give panels a game HUD feel without heavy decoration. */
function Panel({ title, meta, className, children }: { title: string; meta?: string; className?: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className={cn("relative min-w-0 rounded-2xl border border-zinc-200 bg-white/60 p-5 md:p-6 dark:border-zinc-800 dark:bg-zinc-900/40", className)}>
      <span aria-hidden="true" className="pointer-events-none absolute -left-px -top-px h-4 w-4 rounded-tl-2xl border-l-2 border-t-2 border-purple-500" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-px -right-px h-4 w-4 rounded-br-2xl border-b-2 border-r-2 border-purple-500" />
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-zinc-900 dark:text-zinc-100">{title}</h2>
        {meta && <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-zinc-500">{meta}</span>}
      </div>
      {children}
    </section>
  );
}

function Bar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = Math.max(4, Math.min(100, Math.round((value / Math.max(1, max)) * 100)));
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
      <div className="h-full rounded-full bg-gradient-to-r from-purple-600 to-fuchsia-400" style={{ width: `${pct}%` }} />
    </div>
  );
}

interface Quest {
  kind: string;
  icon: typeof Tv;
  item: MediaItem;
  line: string;
  progress?: { current: number; total?: number };
}

export function PlayerProfile({
  shelves,
  gear,
  achievements,
  level,
  levelProgress,
  notesCount,
  calculatorsCount,
}: {
  shelves: InterestShelf[];
  gear: GearItem[];
  achievements: Achievement[];
  level: number;
  levelProgress: number; // 0..1 through the current career year
  notesCount: number;
  calculatorsCount: number;
}) {
  const byId = Object.fromEntries(shelves.map((s) => [s.id, s.items])) as Record<InterestShelf["id"], MediaItem[]>;
  const watching = byId.anime.filter((a) => !a.status || a.status === "CURRENT");

  const quests: Quest[] = [
    ...byId.games.filter((g) => g.rating === "Active").map((g) => ({ kind: "Main quest", icon: Gamepad2, item: g, line: g.subtitle ? `Playing on ${g.subtitle}` : "Playing" })),
    ...watching.slice(0, 3).map((a) => ({
      kind: "Side quest",
      icon: Tv,
      item: a,
      line: a.progress?.total ? `Episode ${a.progress.current} of ${a.progress.total}` : a.progress?.current ? `Episode ${a.progress.current}` : "Watching",
      progress: a.progress,
    })),
    ...byId.music.slice(0, 1).map((t) => ({ kind: "Soundtrack", icon: Disc3, item: t, line: t.subtitle ? `On repeat · ${t.subtitle}` : "On repeat" })),
  ];

  const stats = [
    { label: "Tracks on repeat", value: byId.music.length },
    { label: "Anime in progress", value: watching.length },
    { label: "Films and shows logged", value: byId.movies.length },
    { label: "Games in rotation", value: byId.games.length },
  ];

  const unlocked: Achievement[] = [
    { title: "Veteran", detail: `${level} years shipping software`, icon: "swords" },
    ...(notesCount > 0 ? [{ title: "Digital gardener", detail: `${notesCount} study notes published`, icon: "sprout" }] : []),
    ...(calculatorsCount > 0 ? [{ title: "Toolsmith", detail: `Built ${calculatorsCount} finance calculators`, icon: "wrench" }] : []),
    ...achievements,
  ];

  const collection: { id: string; label: string; icon: typeof Tv; items: MediaItem[] }[] = [
    { id: "music", label: "Top tracks", icon: Music, items: byId.music },
    { id: "anime", label: "Anime", icon: Tv, items: byId.anime },
    { id: "movies", label: "Movies & TV", icon: Clapperboard, items: byId.movies },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Player card */}
      <Panel title="Player 1" meta="vectorbuilds.dev" className="lg:col-span-12">
        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          <div className="relative w-fit">
            <Image src="/images/avatar.jpg" alt="Vatsal Vora" width={96} height={96} className="h-24 w-24 rounded-2xl object-cover ring-2 ring-purple-500/60 ring-offset-4 ring-offset-white dark:ring-offset-zinc-950" />
            <span className="absolute -bottom-2 -right-2 rounded-md bg-zinc-900 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white dark:bg-zinc-100 dark:text-zinc-950">LV {level}</span>
          </div>
          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <p className="text-2xl font-semibold tracking-tight text-zinc-900 md:text-3xl dark:text-zinc-50">Vatsal Vora</p>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                Class: Backend engineer <span className="text-zinc-400">·</span> Home base: Pune
              </p>
            </div>
            <div className="max-w-md space-y-1.5">
              <div className="flex justify-between font-mono text-[11px] uppercase tracking-[0.15em] text-zinc-500">
                <span>XP to level {level + 1}</span>
                <span>{Math.round(levelProgress * 100)}%</span>
              </div>
              <Bar value={Math.round(levelProgress * 100)} max={100} label={`Progress to level ${level + 1}`} />
            </div>
            <NowPlayingStatus />
          </div>
          <dl className="grid grid-cols-2 gap-x-8 gap-y-4 md:w-80">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="text-xs text-zinc-500">{s.label}</dt>
                <dd className="font-mono text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Panel>

      {/* Quest log */}
      <Panel title="Quest log" meta={`${quests.length} active`} className="lg:col-span-7">
        {quests.length === 0 ? (
          <p className="text-sm text-zinc-500">No active quests right now.</p>
        ) : (
          <ul className="space-y-4">
            {quests.map((q) => {
              const Icon = q.icon;
              const body = (
                <div className="flex items-center gap-4">
                  <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-zinc-200 dark:bg-zinc-800">
                    {q.item.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={q.item.imageUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <Icon size={18} className="absolute inset-0 m-auto text-zinc-400" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-purple-700 dark:text-purple-300">
                      <Icon size={12} aria-hidden="true" /> {q.kind}
                    </p>
                    <p className="mt-1 truncate font-medium text-zinc-900 group-hover:text-purple-700 dark:text-zinc-100 dark:group-hover:text-purple-300">{q.item.title}</p>
                    <p className="text-xs text-zinc-500">{q.line}</p>
                    {q.progress?.total ? (
                      <div className="mt-2">
                        <Bar value={q.progress.current} max={q.progress.total} label={`${q.item.title}: ${q.line}`} />
                      </div>
                    ) : null}
                  </div>
                </div>
              );
              return (
                <li key={`${q.kind}-${q.item.id}`}>
                  {q.item.url ? (
                    <a href={q.item.url} target="_blank" rel="noopener noreferrer" className="group block">
                      {body}
                    </a>
                  ) : (
                    body
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      {/* Achievements */}
      <Panel title="Achievements" meta={`${unlocked.length} unlocked`} className="lg:col-span-5">
        <ul className="space-y-3">
          {unlocked.map((a) => {
            const Icon = ACH_ICONS[a.icon ?? "trophy"] ?? Trophy;
            return (
              <li key={a.title} className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-500 text-amber-950 shadow-sm">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{a.title}</p>
                  <p className="truncate text-xs text-zinc-500">{a.detail}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </Panel>

      {/* Inventory */}
      {gear.length > 0 && (
        <Panel title="Inventory" meta="Gear off the clock" className="lg:col-span-12">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {gear.map((g) => {
              const Icon = GEAR_ICONS[g.kind] ?? Gamepad2;
              return (
                <li key={g.name} className="group rounded-xl border border-zinc-200 p-4 transition-colors hover:border-purple-400 dark:border-zinc-800 dark:hover:border-purple-500/60">
                  <Icon size={22} className="text-zinc-400 transition-colors group-hover:text-purple-600 dark:group-hover:text-purple-300" aria-hidden="true" />
                  <p className="mt-4 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{g.name}</p>
                  {g.note && <p className="mt-1 text-xs leading-relaxed text-zinc-500">{g.note}</p>}
                </li>
              );
            })}
          </ul>
        </Panel>
      )}

      {/* Collection */}
      <Panel title="Collection" meta="Live from Spotify, AniList and TMDB" className="lg:col-span-12">
        <div className="space-y-6">
          {collection.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.id}>
                <p className="mb-3 flex items-center gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  <Icon size={14} aria-hidden="true" /> {c.label} <span className="text-zinc-400">{c.items.length}</span>
                </p>
                {c.items.length === 0 ? (
                  <p className="text-xs text-zinc-500">Couldn&apos;t load this right now.</p>
                ) : (
                  <ul className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2">
                    {c.items.slice(0, 14).map((item) => (
                      <li key={item.id} className="w-24 shrink-0 md:w-28">
                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="group block" title={item.subtitle ? `${item.title} · ${item.subtitle}` : item.title}>
                          <div className={cn("overflow-hidden rounded-lg bg-zinc-200 dark:bg-zinc-800", c.id === "music" ? "aspect-square" : "aspect-[2/3]")}>
                            {item.imageUrl && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={item.imageUrl} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                            )}
                          </div>
                          <p className="mt-1.5 line-clamp-2 text-xs leading-snug text-zinc-700 dark:text-zinc-300">{item.title}</p>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
