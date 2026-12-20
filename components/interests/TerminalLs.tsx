import type { InterestShelf } from "@/lib/interests";

/**
 * Option C, "Terminal": the same data as a shell session, matching the notes reader's
 * Terminal theme. Plain text, fast, and very on-brand for an engineer.
 */
export function TerminalLs({ shelves }: { shelves: InterestShelf[] }) {
  return (
    <div style={{ fontFamily: "ui-monospace, 'JetBrains Mono', SFMono-Regular, Menlo, Consolas, monospace" }} className="overflow-hidden rounded-2xl border border-[#1f3a28] bg-[#070b08] text-[13px] leading-relaxed text-[#b8f5c8] shadow-[0_30px_80px_-30px_rgba(34,197,94,0.25)]">
      <div className="flex items-center gap-2 border-b border-[#1f3a28] px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-[#f87171]" />
        <span className="h-3 w-3 rounded-full bg-[#fbbf24]" />
        <span className="h-3 w-3 rounded-full bg-[#4ade80]" />
        <span className="ml-3 text-xs text-[#5f8f6b]">vatsal@vectorbuilds: ~/interests</span>
      </div>
      <div className="space-y-8 p-5 md:p-8">
        {shelves.map((s) => (
          <section key={s.id} aria-label={s.label}>
            <p>
              <span className="text-[#22c55e]">~/interests</span> <span className="text-[#5f8f6b]">$</span> ls -t {s.id}/{" "}
              <span className="text-[#5f8f6b]"># {s.verb.toLowerCase()}, from {s.source}</span>
            </p>
            {s.items.length === 0 ? (
              <p className="mt-2 text-[#f87171]">ls: {s.id}/: couldn&apos;t load right now</p>
            ) : (
              <ol className="mt-2 grid gap-x-8 md:grid-cols-2">
                {s.items.slice(0, 10).map((item, i) => (
                  <li key={item.id} className="flex min-w-0 gap-3 py-0.5">
                    <span className="w-5 shrink-0 text-right text-[#5f8f6b]">{String(i + 1).padStart(2, "0")}</span>
                    {item.url ? (
                      <a href={item.url} target="_blank" rel="noopener noreferrer" className="truncate text-[#e6ffe9] hover:text-[#fbbf24] hover:underline">
                        {item.title}
                      </a>
                    ) : (
                      <span className="truncate text-[#e6ffe9]">{item.title}</span>
                    )}
                    {item.subtitle && <span className="hidden shrink-0 truncate text-[#5f8f6b] sm:inline">· {item.subtitle}</span>}
                    {item.rating != null && item.rating !== "" && <span className="ml-auto shrink-0 text-[#fbbf24]">{item.rating}</span>}
                  </li>
                ))}
              </ol>
            )}
          </section>
        ))}
        <p>
          <span className="text-[#22c55e]">~/interests</span> <span className="text-[#5f8f6b]">$</span>{" "}
          <span className="inline-block h-4 w-2 translate-y-0.5 bg-[#b8f5c8] motion-safe:animate-pulse" aria-hidden="true" />
        </p>
      </div>
    </div>
  );
}
