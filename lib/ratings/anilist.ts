import type { Title } from "./types";

/** AniList: popular and top anime, search, Vatsal's scores (public, by username) and writing a score (needs ANILIST_TOKEN). */
const ENDPOINT = "https://graphql.anilist.co";
export const ANILIST_USER = "vector30";
export const ANIME_TAG = "ratings-anime";

const MEDIA = `id title { english romaji } coverImage { large } seasonYear startDate { year } averageScore siteUrl`;

interface AniMedia {
  id: number;
  title: { english: string | null; romaji: string | null };
  coverImage?: { large?: string | null } | null;
  seasonYear?: number | null;
  startDate?: { year?: number | null } | null;
  averageScore?: number | null;
  siteUrl?: string | null;
}
interface AniEntry {
  mediaId: number;
  score: number | null;
  status: string | null;
  updatedAt: number | null;
  media: AniMedia;
}

/** One AniList media object as a Title (averageScore is out of 100). */
export function animeTitle(m: AniMedia): Title {
  return {
    kind: "anime",
    id: m.id,
    title: m.title.english || m.title.romaji || `Anime ${m.id}`,
    year: m.seasonYear ?? m.startDate?.year ?? undefined,
    imageUrl: m.coverImage?.large ?? undefined,
    url: m.siteUrl || `https://anilist.co/anime/${m.id}`,
    community: m.averageScore ? Math.round(m.averageScore) / 10 : undefined,
  };
}

/** Every entry on his lists, keyed by media id. Score 0 means "not scored". */
export function animeScores(lists: { entries: AniEntry[] }[]): Map<number, Title> {
  const out = new Map<number, Title>();
  for (const list of lists) {
    for (const e of list.entries) {
      out.set(e.mediaId, {
        ...animeTitle(e.media),
        mine: e.score && e.score > 0 ? e.score : undefined,
        status: e.status ?? undefined,
        ratedAt: e.updatedAt ? new Date(e.updatedAt * 1000).toISOString().slice(0, 10) : undefined,
      });
    }
  }
  return out;
}

async function gql<T>(query: string, variables: Record<string, unknown>, init: { token?: string; revalidate?: number; tags?: string[]; noStore?: boolean } = {}): Promise<T> {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}),
    },
    body: JSON.stringify({ query, variables }),
    ...(init.noStore ? { cache: "no-store" as const } : { next: { revalidate: init.revalidate ?? 3600, tags: init.tags } }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`AniList ${res.status}: ${JSON.stringify(json.errors ?? json).slice(0, 300)}`);
  return json.data as T;
}

/** Trending now, or the best-scored anime that enough people have watched. */
export async function listAnime(list: "popular" | "top"): Promise<Title[]> {
  const sort = list === "popular" ? "TRENDING_DESC" : "SCORE_DESC";
  const query = `query ($sort: [MediaSort]) { Page(page: 1, perPage: 40) { media(type: ANIME, isAdult: false, sort: $sort, popularity_greater: ${list === "top" ? 20000 : 0}) { ${MEDIA} } } }`;
  try {
    const data = await gql<{ Page: { media: AniMedia[] } }>(query, { sort: [sort] }, { revalidate: 6 * 3600 });
    return data.Page.media.map(animeTitle);
  } catch (err) {
    console.error("AniList list failed:", err);
    return [];
  }
}

export async function searchAnime(q: string): Promise<Title[]> {
  const query = `query ($q: String) { Page(page: 1, perPage: 24) { media(type: ANIME, isAdult: false, search: $q, sort: [SEARCH_MATCH]) { ${MEDIA} } } }`;
  try {
    const data = await gql<{ Page: { media: AniMedia[] } }>(query, { q }, { revalidate: 3600 });
    return data.Page.media.map(animeTitle);
  } catch (err) {
    console.error("AniList search failed:", err);
    return [];
  }
}

/** His AniList entries with scores on a 10-point scale, whatever scale his profile uses. */
export async function myAnime(): Promise<Map<number, Title>> {
  const query = `query ($user: String) { MediaListCollection(userName: $user, type: ANIME) { lists { entries { mediaId score(format: POINT_10_DECIMAL) status updatedAt media { ${MEDIA} } } } } }`;
  try {
    const data = await gql<{ MediaListCollection: { lists: { entries: AniEntry[] }[] } }>(query, { user: ANILIST_USER }, { revalidate: 600, tags: [ANIME_TAG] });
    return animeScores(data.MediaListCollection?.lists ?? []);
  } catch (err) {
    console.error("AniList scores failed:", err);
    return new Map();
  }
}

export const canWriteAnime = () => Boolean(process.env.ANILIST_TOKEN);

/**
 * Save a 1–10 score on his AniList list, or clear it with null. A title that isn't on his
 * list yet is added as Completed, since he rates what he has watched. Clearing keeps the entry.
 */
export async function saveAnimeScore(mediaId: number, score: number | null): Promise<void> {
  const token = process.env.ANILIST_TOKEN;
  if (!token) throw new Error("ANILIST_TOKEN is not set");
  const current = await gql<{ Media: { mediaListEntry: { id: number; status: string } | null } }>(
    `query ($id: Int) { Media(id: $id, type: ANIME) { mediaListEntry { id status } } }`,
    { id: mediaId },
    { token, noStore: true },
  );
  const entry = current.Media.mediaListEntry;
  if (!entry && score === null) return;
  await gql(
    `mutation ($mediaId: Int, $scoreRaw: Int, $status: MediaListStatus) { SaveMediaListEntry(mediaId: $mediaId, scoreRaw: $scoreRaw, status: $status) { id } }`,
    { mediaId, scoreRaw: score === null ? 0 : score * 10, ...(entry ? {} : { status: "COMPLETED" }) },
    { token, noStore: true },
  );
}
