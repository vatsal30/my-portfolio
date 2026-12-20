import type { Title } from "./types";

/**
 * TMDB: trending and top-rated films, search, and Vatsal's own film ratings.
 * Lists need TMDB_READ_TOKEN (already used by Interests). Reading and writing his
 * ratings also needs TMDB_SESSION_ID, a session tied to his TMDB account.
 */
const API = "https://api.themoviedb.org/3";
export const MOVIE_TAG = "ratings-movies";

interface TmdbMovie {
  id: number;
  title?: string;
  release_date?: string;
  poster_path?: string | null;
  vote_average?: number;
  vote_count?: number;
  rating?: number;
  account_rating?: { value?: number; created_at?: string } | null;
}

export function movieTitle(m: TmdbMovie): Title {
  const year = Number((m.release_date ?? "").slice(0, 4));
  return {
    kind: "movie",
    id: m.id,
    title: m.title || `Film ${m.id}`,
    year: Number.isFinite(year) && year > 0 ? year : undefined,
    imageUrl: m.poster_path ? `https://image.tmdb.org/t/p/w185${m.poster_path}` : undefined,
    url: `https://www.themoviedb.org/movie/${m.id}`,
    community: m.vote_count && m.vote_average ? Math.round(m.vote_average * 10) / 10 : undefined,
  };
}

/** One item from /account/{id}/rated/movies. TMDB allows half points, so 7.5 stays 7.5. */
export function ratedMovie(m: TmdbMovie): Title {
  const value = m.account_rating?.value ?? m.rating;
  return { ...movieTitle(m), mine: value && value > 0 ? value : undefined, ratedAt: m.account_rating?.created_at?.slice(0, 10) };
}

const readToken = () => process.env.TMDB_READ_TOKEN;
const sessionId = () => process.env.TMDB_SESSION_ID;
export const canReadMyMovies = () => Boolean(readToken() && sessionId());
export const canWriteMovies = canReadMyMovies;

async function tmdb<T>(path: string, params: Record<string, string | number> = {}, init: RequestInit & { next?: { revalidate?: number; tags?: string[] } } = {}): Promise<T> {
  const token = readToken();
  if (!token) throw new Error("TMDB_READ_TOKEN is not set");
  const url = `${API}${path}?${new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]))}`;
  const res = await fetch(url, { ...init, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json;charset=utf-8", ...(init.headers ?? {}) } });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`TMDB ${res.status} on ${path}: ${JSON.stringify(json).slice(0, 200)}`);
  return json as T;
}

/** Trending this week, or TMDB's all-time top rated. Two pages, 40 films. */
export async function listMovies(list: "popular" | "top"): Promise<Title[]> {
  if (!readToken()) return [];
  const path = list === "popular" ? "/trending/movie/week" : "/movie/top_rated";
  try {
    const pages = await Promise.all([1, 2].map((page) => tmdb<{ results: TmdbMovie[] }>(path, { language: "en-US", page }, { next: { revalidate: 6 * 3600 } })));
    const seen = new Set<number>();
    return pages.flatMap((p) => p.results).filter((m) => !seen.has(m.id) && seen.add(m.id)).map(movieTitle);
  } catch (err) {
    console.error("TMDB list failed:", err);
    return [];
  }
}

export async function searchMovies(q: string): Promise<Title[]> {
  if (!readToken()) return [];
  try {
    const data = await tmdb<{ results: TmdbMovie[] }>("/search/movie", { query: q, include_adult: "false", language: "en-US", page: 1 }, { next: { revalidate: 3600 } });
    return data.results.slice(0, 24).map(movieTitle);
  } catch (err) {
    console.error("TMDB search failed:", err);
    return [];
  }
}

async function accountId(): Promise<number> {
  const data = await tmdb<{ id: number }>("/account", { session_id: sessionId()! }, { next: { revalidate: 24 * 3600 } });
  return data.id;
}

/** Every film he has rated on TMDB, keyed by id. Empty without TMDB_SESSION_ID. */
export async function myMovies(): Promise<Map<number, Title>> {
  const out = new Map<number, Title>();
  if (!canReadMyMovies()) return out;
  try {
    const id = await accountId();
    const opts = { next: { revalidate: 600, tags: [MOVIE_TAG] } };
    const params = { session_id: sessionId()!, language: "en-US", sort_by: "created_at.desc" };
    const first = await tmdb<{ results: TmdbMovie[]; total_pages: number }>(`/account/${id}/rated/movies`, { ...params, page: 1 }, opts);
    const rest = await Promise.all(
      Array.from({ length: Math.min(first.total_pages, 25) - 1 }, (_, i) => tmdb<{ results: TmdbMovie[] }>(`/account/${id}/rated/movies`, { ...params, page: i + 2 }, opts)),
    );
    for (const m of [first, ...rest].flatMap((p) => p.results)) out.set(m.id, ratedMovie(m));
  } catch (err) {
    console.error("TMDB rated movies failed:", err);
  }
  return out;
}

/** Rate a film 1–10 on his TMDB account, or remove the rating with null. */
export async function saveMovieScore(movieId: number, score: number | null): Promise<void> {
  if (!canWriteMovies()) throw new Error("TMDB_SESSION_ID or TMDB_READ_TOKEN is not set");
  await tmdb(`/movie/${movieId}/rating`, { session_id: sessionId()! }, score === null ? { method: "DELETE", cache: "no-store" } : { method: "POST", cache: "no-store", body: JSON.stringify({ value: score }) });
}
