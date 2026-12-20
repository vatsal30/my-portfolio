import { CATEGORY_LABEL, type Pick } from "@/lib/interestsShared";

/** Recommendations: a few favourites, each with one line on why. */
export function Picks({ picks }: { picks: Pick[] }) {
  return (
    <ul className="grid gap-px overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-200 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-800">
      {picks.map((p) => (
        <li key={`${p.category}-${p.title}`} className="bg-white p-6 dark:bg-zinc-950">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-purple-700 dark:text-purple-300">{CATEGORY_LABEL[p.category]}</p>
          <p className="mt-2 text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            {p.url ? (
              <a href={p.url} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                {p.title}
              </a>
            ) : (
              p.title
            )}
          </p>
          <p className="mt-2 text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-400">{p.reason}</p>
        </li>
      ))}
    </ul>
  );
}
