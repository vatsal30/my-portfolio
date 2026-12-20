"use client";

import { useEffect, useState } from "react";
import type { TocItem } from "@/lib/noteBody";
import { cn } from "@/lib/utils";

/** Sticky contents list for wide screens; marks the section being read. */
export function NoteToc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const headings = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => !!el);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -70% 0px" },
    );
    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [items]);

  return (
    <aside className="hidden lg:block">
      <nav aria-label="On this page" className="sticky top-28 max-h-[calc(100vh-9rem)] overflow-y-auto pb-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-zinc-500">On this page</p>
        <ol className="space-y-1.5 border-l border-zinc-200 text-sm dark:border-zinc-800">
          {items.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={cn(
                  "-ml-px block border-l py-0.5 leading-snug transition-colors",
                  item.depth === 3 ? "pl-6" : "pl-3",
                  active === item.id
                    ? "border-purple-600 text-zinc-900 dark:border-purple-300 dark:text-zinc-100"
                    : "border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100",
                )}
              >
                {item.text}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </aside>
  );
}
