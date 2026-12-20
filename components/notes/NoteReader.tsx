"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

const THEMES = [
  { id: "clean", label: "Clean" },
  { id: "paper", label: "Paper" },
  { id: "terminal", label: "Terminal" },
] as const;
type ReaderTheme = (typeof THEMES)[number]["id"];
const KEY = "reader-theme";

/**
 * The reading view for a note: a quiet header and a theme switch (Clean, Paper,
 * Terminal). The choice is kept in this browser only.
 */
export function NoteReader({ title, category, date, children }: { title: string; category?: string; date?: string; children: React.ReactNode }) {
  const [theme, setTheme] = useState<ReaderTheme>("clean");

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the saved choice once, after hydration
    if (saved && THEMES.some((t) => t.id === saved)) setTheme(saved as ReaderTheme);
  }, []);

  const choose = (t: ReaderTheme) => {
    setTheme(t);
    localStorage.setItem(KEY, t);
  };

  return (
    <article data-reader-theme={theme} className="reader container mx-auto max-w-3xl px-4 pt-24 pb-32">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <Link href="/notes" className="reader-back group inline-flex items-center gap-2 text-sm">
          <ArrowLeft size={15} className="transition-transform group-hover:-translate-x-1" aria-hidden="true" />
          All notes
        </Link>
        <div role="radiogroup" aria-label="Reading theme" className="reader-switch inline-flex rounded-full p-0.5 text-xs">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={theme === t.id}
              onClick={() => choose(t.id)}
              className={cn("rounded-full px-3 py-1 font-medium transition-colors", theme === t.id && "is-active")}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="reader-surface">
        {theme === "terminal" && (
          <div className="reader-titlebar" aria-hidden="true">
            <span />
            <span />
            <span />
            <p>~/notes $ cat &quot;{title}.md&quot;</p>
          </div>
        )}
        <header className="reader-header">
          {(category || date) && (
            <p className="reader-meta">
              {category}
              {category && date && " · "}
              {date}
            </p>
          )}
          <h1 className="reader-title">{title}</h1>
        </header>
        <div className="reader-body">{children}</div>
      </div>
    </article>
  );
}
