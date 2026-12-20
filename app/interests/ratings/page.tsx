import Link from "next/link";
import LLMWrapper from "@/components/LLMWrapper";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/Liner";
import { isSignedIn, loadBoard } from "@/lib/ratings/board";
import { raterPassword } from "@/lib/ratings/auth";
import { verdictFor } from "@/lib/ratings/verdict";
import type { Kind, ListKey } from "@/lib/ratings/types";
import { RatingBoard } from "@/components/ratings/RatingBoard";
import { OwnerPanel } from "@/components/ratings/OwnerPanel";
import { cn } from "@/lib/utils";

export const metadata = pageMetadata({
  path: "/interests/ratings",
  title: "Ratings",
  description: "Popular films and anime with Vatsal Vora's own verdicts: Skip, Timepass, Go For It or Perfection.",
});

const LISTS: { key: ListKey; label: string }[] = [
  { key: "popular", label: "Popular now" },
  { key: "top", label: "All-time top" },
  { key: "mine", label: "My ratings" },
];

function href(kind: Kind, list: ListKey) {
  return `/interests/ratings?${new URLSearchParams({ kind, list })}`;
}

export default async function RatingsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const kind: Kind = sp.kind === "anime" ? "anime" : "movie";
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const list: ListKey = q ? "search" : sp.list === "top" || sp.list === "mine" ? sp.list : "popular";

  const [board, signedIn] = await Promise.all([loadBoard(kind, list, q), isSignedIn()]);
  const ratingOn = Boolean(raterPassword());
  const rated = board.counts.reduce((n, c) => n + c.count, 0);

  const llm = `# Ratings\n\n${kind === "anime" ? "Anime" : "Films"} (${list}):\n${board.items
    .slice(0, 40)
    .map((t) => `- ${t.title}${t.year ? ` (${t.year})` : ""}${t.mine ? `: ${t.mine}/10, ${verdictFor(t.mine)?.label}` : ""}`)
    .join("\n")}`;

  return (
    <LLMWrapper llmContent={llm}>
      <div className="container mx-auto max-w-6xl px-4 pt-28 pb-32 space-y-10">
        <PageHeader
          eyebrow="Interests / Ratings"
          title="What I'd tell you to watch"
          intro={
            <>
              Popular films from TMDB and anime from AniList, with my verdict on what I&apos;ve seen. Scores are out of 10: 1 to 4 is Skip, 5 to 6 Timepass, 7 to 8 Go For It,
              9 to 10 Perfection. <Link href="/interests" className="underline underline-offset-4 hover:text-purple-700 dark:hover:text-purple-300">Back to Interests</Link>
            </>
          }
        />

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <nav aria-label="Films or anime" className="inline-flex rounded-full border border-zinc-200 p-1 text-sm dark:border-zinc-800">
            {(["movie", "anime"] as Kind[]).map((k) => (
              <Link
                key={k}
                href={href(k, list === "search" ? "popular" : list)}
                aria-current={k === kind ? "page" : undefined}
                className={cn("rounded-full px-4 py-1.5 font-medium", k === kind ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100")}
              >
                {k === "movie" ? "Films" : "Anime"}
              </Link>
            ))}
          </nav>
          <form action="/interests/ratings" className="flex w-full gap-2 md:w-80" role="search">
            <input type="hidden" name="kind" value={kind} />
            <label htmlFor="ratings-q" className="sr-only">Search {kind === "anime" ? "anime" : "films"}</label>
            <input
              id="ratings-q"
              name="q"
              defaultValue={q}
              placeholder={kind === "anime" ? "Search anime" : "Search films"}
              className="min-w-0 flex-1 rounded-full border border-zinc-200 bg-transparent px-4 py-2 text-sm outline-none focus:border-purple-500 dark:border-zinc-800"
            />
            <button className="rounded-full border border-zinc-200 px-4 py-2 text-sm font-medium hover:border-purple-500 dark:border-zinc-800">Search</button>
          </form>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-zinc-200 pb-3 text-sm dark:border-zinc-800">
          {LISTS.map((l) => (
            <Link
              key={l.key}
              href={href(kind, l.key)}
              aria-current={l.key === list ? "page" : undefined}
              className={cn("font-medium", l.key === list ? "text-purple-700 dark:text-purple-300" : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100")}
            >
              {l.label}
              {l.key === "mine" && rated > 0 && <span className="ml-1.5 font-mono text-xs text-zinc-400">{rated}</span>}
            </Link>
          ))}
          {list === "search" && <span className="font-medium text-purple-700 dark:text-purple-300">Results for &ldquo;{q}&rdquo;</span>}
          {rated > 0 && (
            <span className="flex w-full flex-wrap gap-3 font-mono sm:ml-auto sm:w-auto text-xs text-zinc-500 dark:text-zinc-400">
              {board.counts.map((c) => (
                <span key={c.key}>
                  {c.label} {c.count}
                </span>
              ))}
            </span>
          )}
        </div>

        <RatingBoard
          kind={kind}
          items={board.items}
          canRate={signedIn && board.canWrite}
          empty={
            list === "mine"
              ? !board.canReadMine && signedIn
                ? "Add TMDB_SESSION_ID in Vercel to read and save your film ratings."
                : "No ratings here yet."
              : "Nothing came back from the source just now. Try again in a minute."
          }
        />

        {ratingOn && <OwnerPanel signedIn={signedIn} canWrite={board.canWrite} kind={kind} />}

        <p className="text-xs text-zinc-500 dark:text-zinc-500">
          Film data from TMDB, anime data from AniList. This site uses the TMDB API but is not endorsed or certified by TMDB.{" "}
          <a href="/interests/ratings/export" className="underline underline-offset-4">Download my ratings as CSV</a>
        </p>
      </div>
    </LLMWrapper>
  );
}
