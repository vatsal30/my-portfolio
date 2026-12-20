import type { InterestShelf } from "@/lib/interests";
import { cn } from "@/lib/utils";

/**
 * Option B, "Now board": a bento of four tiles, one per kind. Each leads with the thing
 * I'm most into right now, large, with the next few listed underneath.
 */
export function NowBoard({ shelves }: { shelves: InterestShelf[] }) {
  const spans: Record<string, string> = {
    music: "md:col-span-4 md:row-span-2",
    anime: "md:col-span-2 md:row-span-2",
    movies: "md:col-span-3",
    games: "md:col-span-3",
  };
  return (
    <div className="grid auto-rows-[minmax(14rem,auto)] grid-cols-1 gap-4 md:grid-cols-6">
      {shelves.map((s) => {
        const [lead, ...rest] = s.items;
        const tall = s.id === "music" || s.id === "anime";
        return (
          <section key={s.id} aria-label={s.label} className={cn("relative isolate flex flex-col overflow-hidden rounded-3xl border border-zinc-200 p-6 dark:border-zinc-800", spans[s.id])}>
            {lead?.imageUrl && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={lead.imageUrl} alt="" aria-hidden="true" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-90" />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-zinc-950 via-zinc-950/70 to-zinc-950/10" />
              </>
            )}
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em]">
              <span className={lead?.imageUrl ? "text-white/80" : "text-zinc-500"}>{s.label}</span>
              <span className={lead?.imageUrl ? "text-white/50" : "text-zinc-400"}>{s.source}</span>
            </div>
            {lead ? (
              <div className={cn("mt-auto pt-10", lead.imageUrl ? "text-white" : "text-zinc-900 dark:text-zinc-100")}>
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-purple-300">{s.verb}</p>
                {lead.url ? (
                  <a href={lead.url} target="_blank" rel="noopener noreferrer" className={cn("mt-2 block font-semibold leading-tight tracking-tight hover:underline", tall ? "text-3xl md:text-4xl" : "text-2xl")}>
                    {lead.title}
                  </a>
                ) : (
                  <p className={cn("mt-2 font-semibold leading-tight tracking-tight", tall ? "text-3xl md:text-4xl" : "text-2xl")}>{lead.title}</p>
                )}
                {lead.subtitle && <p className="mt-1 text-sm opacity-75">{lead.subtitle}</p>}
                {rest.length > 0 && (
                  <ol className={cn("mt-5 space-y-1.5 border-t pt-4 text-sm", lead.imageUrl ? "border-white/15" : "border-zinc-200 dark:border-zinc-800")}>
                    {rest.slice(0, tall ? 4 : 2).map((item, i) => (
                      <li key={item.id} className="flex gap-3">
                        <span className="w-4 font-mono text-xs opacity-50">{i + 2}</span>
                        <span className="line-clamp-1 opacity-90">{item.title}</span>
                        {item.subtitle && <span className="ml-auto hidden shrink-0 opacity-50 sm:inline">{item.subtitle}</span>}
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            ) : (
              <p className="mt-auto text-sm text-zinc-500">Couldn&apos;t load this right now.</p>
            )}
          </section>
        );
      })}
    </div>
  );
}
