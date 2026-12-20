import Link from "next/link";
import Image from "next/image";
import { Linkedin } from "lucide-react";
import type { TocItem } from "@/lib/noteBody";
import { NoteToc } from "./NoteToc";

/**
 * The reading view for a note, in one clean theme: breadcrumb, title, tags and byline,
 * then the note across the full content width with a sticky contents list beside it on
 * wide screens, and a short author card at the end.
 */
export function NoteReader({
  title,
  category,
  date,
  tags,
  minutes,
  toc,
  children,
}: {
  title: string;
  category?: string;
  date?: string;
  tags?: string[];
  minutes: number;
  toc: TocItem[];
  children: React.ReactNode;
}) {
  const showToc = toc.length >= 3;
  return (
    <article className="reader container mx-auto max-w-6xl px-4 pt-24 pb-32 md:px-8">
      <nav aria-label="Breadcrumb" className="mb-8 text-sm text-zinc-500">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-100">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/notes" className="hover:text-zinc-900 dark:hover:text-zinc-100">Notes</Link></li>
          {category && (
            <>
              <li aria-hidden="true">/</li>
              <li className="text-zinc-700 dark:text-zinc-300">{category}</li>
            </>
          )}
        </ol>
      </nav>

      <header className="max-w-4xl">
        <h1 className="reader-title">{title}</h1>
        {tags && tags.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-x-3 gap-y-1 text-sm">
            {tags.slice(0, 8).map((t) => (
              <li key={t} className="text-purple-700 dark:text-purple-300">#{String(t).replace(/^#/, "")}</li>
            ))}
          </ul>
        )}
        <div className="mt-6 flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
          <Image src="/images/avatar.jpg" alt="" width={36} height={36} className="h-9 w-9 rounded-full object-cover" />
          <p>
            <span className="font-medium text-zinc-900 dark:text-zinc-100">Vatsal Vora</span>
            <span className="mx-2 text-zinc-300 dark:text-zinc-700">·</span>
            {date && (
              <>
                <time dateTime={date}>{new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</time>
                <span className="mx-2 text-zinc-300 dark:text-zinc-700">·</span>
              </>
            )}
            {minutes} min read
          </p>
        </div>
      </header>

      <div className={showToc ? "mt-12 grid gap-16 lg:grid-cols-[minmax(0,1fr)_14rem]" : "mt-12"}>
        <div className="reader-body min-w-0">{children}</div>
        {showToc && <NoteToc items={toc} />}
      </div>

      <footer className="mt-20 flex flex-col gap-5 border-t border-zinc-200 pt-10 sm:flex-row sm:items-center dark:border-zinc-800">
        <Image src="/images/avatar.jpg" alt="" width={56} height={56} className="h-14 w-14 rounded-full object-cover" />
        <div className="flex-1">
          <p className="font-medium text-zinc-900 dark:text-zinc-100">Written by Vatsal Vora</p>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Senior software engineer in Pune working on backend, distributed systems and applied AI. These are my study notes, kept in Obsidian and published as I learn.
          </p>
        </div>
        <div className="flex gap-2 text-sm">
          <Link href="/notes" className="rounded-full border border-zinc-300 px-4 py-2 font-medium hover:border-zinc-500 dark:border-zinc-700">More notes</Link>
          <a href="https://www.linkedin.com/in/vatsal30/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 font-medium text-white dark:bg-zinc-100 dark:text-zinc-950">
            <Linkedin size={14} aria-hidden="true" /> Connect
          </a>
        </div>
      </footer>
    </article>
  );
}
