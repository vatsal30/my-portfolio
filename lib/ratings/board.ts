import { cookies } from "next/headers";
import { RATER_COOKIE, raterPassword, verifyToken } from "./auth";
import { canWriteAnime, listAnime, myAnime, searchAnime } from "./anilist";
import { canReadMyMovies, canWriteMovies, listMovies, myMovies, searchMovies } from "./tmdb";
import { summarize, withMine } from "./merge";
import type { Kind, ListKey, Title } from "./types";

export async function isSignedIn(): Promise<boolean> {
  const jar = await cookies();
  return verifyToken(jar.get(RATER_COOKIE)?.value, raterPassword());
}

export interface Board {
  items: Title[];
  counts: ReturnType<typeof summarize>;
  canWrite: boolean;
  canReadMine: boolean;
}

export async function loadBoard(kind: Kind, list: ListKey, q: string): Promise<Board> {
  const anime = kind === "anime";
  const minePromise = anime ? myAnime() : myMovies();
  const source: Promise<Title[]> =
    list === "mine" ? Promise.resolve([]) : list === "search" ? (anime ? searchAnime(q) : searchMovies(q)) : anime ? listAnime(list) : listMovies(list);
  const [mine, items] = await Promise.all([minePromise, source]);
  const rated = [...mine.values()].filter((t) => t.mine);
  return {
    items: list === "mine" ? rated.sort((a, b) => (b.mine ?? 0) - (a.mine ?? 0) || (b.ratedAt ?? "").localeCompare(a.ratedAt ?? "")) : withMine(items, mine),
    counts: summarize(rated),
    canWrite: anime ? canWriteAnime() : canWriteMovies(),
    canReadMine: anime ? true : canReadMyMovies(),
  };
}
