import type { Bar } from "@/lib/interestsShared";

function Bars({ title, note, bars }: { title: string; note: string; bars: Bar[] }) {
  const max = Math.max(1, ...bars.map((b) => b.value));
  return (
    <section aria-label={title} className="min-w-0">
      <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{title}</h3>
      <p className="mt-0.5 text-xs text-zinc-500">{note}</p>
      {bars.length === 0 ? (
        <p className="mt-5 text-sm text-zinc-500">Couldn&apos;t load this right now.</p>
      ) : (
        <ol className="mt-5 space-y-2.5">
          {bars.map((b, i) => (
            <li key={b.label} className="grid grid-cols-[minmax(0,7.5rem)_1fr_1.5rem] items-center gap-3 text-sm">
              <span className="truncate text-zinc-700 dark:text-zinc-300">{b.label}</span>
              <span className="h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-900">
                <span
                  className="block h-full rounded-full"
                  style={{ width: `${Math.max(6, (b.value / max) * 100)}%`, background: `color-mix(in srgb, #a855f7 ${100 - i * 9}%, #71717a)` }}
                />
              </span>
              <span className="text-right font-mono text-xs tabular-nums text-zinc-500">{b.value}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

/**
 * Taste map: what my listening and watching add up to, counted from Spotify, TMDB and
 * AniList. A short sentence names the top of each list, then the bars show the rest.
 */
export function TasteMap({ music, musicIsGenres, anime, screen }: { music: Bar[]; musicIsGenres: boolean; anime: Bar[]; screen: Bar[] }) {
  const top = (b: Bar[]) => b.slice(0, 2).map((x) => x.label);
  const parts = [
    music.length ? `${musicIsGenres ? "mostly" : "a lot of"} ${top(music).join(" and ")} in my ears` : "",
    screen.length ? `${top(screen).join(" and ")} on screen` : "",
    anime.length ? `${top(anime).join(" and ")} in anime` : "",
  ].filter(Boolean);
  return (
    <div className="space-y-10">
      {parts.length > 0 && (
        <p className="max-w-3xl text-xl leading-snug tracking-tight text-zinc-900 md:text-2xl dark:text-zinc-100">
          Right now it&apos;s {parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}` : parts[0]}.
        </p>
      )}
      <div className="grid gap-10 md:grid-cols-3">
        <Bars title="Music" note={musicIsGenres ? "Genres of my top artists on Spotify" : "Artists across my top tracks on Spotify"} bars={music} />
        <Bars title="Movies & TV" note="Genres on my TMDB list" bars={screen} />
        <Bars title="Anime" note="Genres across my AniList" bars={anime} />
      </div>
    </div>
  );
}
