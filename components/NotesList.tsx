"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { NoteMeta } from "@/lib/github";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export default function NotesList({ notes, basePath = "/notes" }: { notes: NoteMeta[]; basePath?: string }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Cmd+K / Ctrl+K focuses the search box.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Topics with how many notes each holds, biggest first.
  const topics = useMemo(() => {
    const counts = new Map<string, number>();
    for (const n of notes) counts.set(n.category, (counts.get(n.category) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((note) => {
      const matchesSearch =
        !q || note.title.toLowerCase().includes(q) || (note.tags?.some((t) => t.toLowerCase().includes(q)) ?? false);
      const matchesCategory = !activeTag || note.category === activeTag;
      return matchesSearch && matchesCategory;
    });
  }, [notes, searchQuery, activeTag]);

  const chip = (active: boolean) =>
    cn(
      "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
      active
        ? "border-purple-700 bg-purple-700 text-white dark:border-purple-300 dark:bg-purple-300 dark:text-zinc-950"
        : "border-zinc-300 text-zinc-700 hover:border-zinc-500 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-500",
    );

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="relative">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-zinc-400" />
          <label htmlFor="notes-search" className="sr-only">
            Search notes
          </label>
          <input
            id="notes-search"
            ref={searchInputRef}
            type="search"
            placeholder="Search notes"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full border-0 border-b border-zinc-300 bg-transparent py-3 pl-7 pr-12 text-zinc-900 placeholder:text-zinc-400 focus:border-purple-700 focus:outline-none focus:ring-0 dark:border-zinc-700 dark:text-zinc-100 dark:focus:border-purple-300"
          />
          <kbd className="pointer-events-none absolute right-0 top-1/2 hidden -translate-y-1/2 rounded border border-zinc-300 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:border-zinc-700 sm:inline">
            ⌘K
          </kbd>
        </div>

        {topics.length > 0 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
            <button type="button" onClick={() => setActiveTag(null)} aria-pressed={activeTag === null} className={chip(activeTag === null)}>
              All <span className="opacity-60">{notes.length}</span>
            </button>
            {topics.map(([topic, count]) => (
              <button key={topic} type="button" onClick={() => setActiveTag(topic)} aria-pressed={activeTag === topic} className={chip(activeTag === topic)}>
                {topic} <span className="opacity-60">{count}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500" aria-live="polite">
        {filteredNotes.length} {filteredNotes.length === 1 ? "note" : "notes"}
      </p>

      {filteredNotes.length > 0 ? (
        <ol className="border-t border-zinc-200 dark:border-zinc-800">
          {filteredNotes.map((note) => (
            <li key={note.slug} className="border-b border-zinc-200 dark:border-zinc-800">
              <Link href={`${basePath}/${note.slug}`} className="group block py-5">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="text-base md:text-lg font-semibold text-zinc-900 transition-colors group-hover:text-purple-700 dark:text-zinc-100 dark:group-hover:text-purple-300">
                    {note.title}
                  </h2>
                  <span className="shrink-0 font-mono text-[11px] uppercase tracking-widest text-zinc-500">{note.category}</span>
                </div>
                {note.excerpt && <p className="mt-1.5 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">{note.excerpt}</p>}
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <p className="border-y border-dashed border-zinc-300 py-12 text-center text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
          {notes.length === 0 ? "Notes couldn't be loaded right now." : "No notes match that search or topic."}
        </p>
      )}
    </div>
  );
}
