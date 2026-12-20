import fs from "fs";
import path from "path";
import matter from "gray-matter";

import { getSpotifyTopArtists, getSpotifyTopTracks } from "@/lib/spotify";
import { getTmdbRecentlyWatched } from "@/lib/tmdb";
import { getAniListCurrentlyWatching } from "@/lib/anilist";
import type { MediaItem } from "@/components/MediaGrid";

export type Category = "music" | "anime" | "movies" | "games";
export const CATEGORY_LABEL: Record<Category, string> = { music: "Music", anime: "Anime", movies: "Movies & TV", games: "Games" };

export interface LogEntry {
    category: Category;
    /** ISO date (YYYY-MM or YYYY-MM-DD); undated entries sit under "Lately". */
    date?: string;
    verb: string;
    title: string;
    detail?: string;
    url?: string;
    imageUrl?: string;
}
export interface Pick { category: Category; title: string; reason: string; url?: string }
export interface Photo { src: string; caption?: string; date?: string; alt: string }
export interface Bar { label: string; value: number }
export interface MusicPeriod { label: string; tracks: MediaItem[] }

export interface InterestsData {
    music: MusicPeriod[];
    log: LogEntry[];
    picks: Pick[];
    photos: Photo[];
    taste: { music: Bar[]; musicIsGenres: boolean; anime: Bar[]; screen: Bar[] };
    /** Everything fetched, for the LLM view. */
    raw: { tracks: MediaItem[]; anime: MediaItem[]; movies: MediaItem[]; games: MediaItem[] };
}

const CATEGORIES: Category[] = ["music", "anime", "movies", "games"];
const isCategory = (c: unknown): c is Category => CATEGORIES.includes(c as Category);
const dateish = (d: unknown) => (typeof d === "string" || typeof d === "number" ? String(d).slice(0, 10) : d instanceof Date ? d.toISOString().slice(0, 10) : undefined);

function readFrontmatter(file: string): Record<string, unknown> {
    try {
        return matter(fs.readFileSync(path.join(process.cwd(), "content", file), "utf8")).data;
    } catch {
        return {};
    }
}

interface GameData { title: string; platform?: string; coverUrl?: string; rating?: number; since?: string; finished?: string }

/** Games from content/games.md as changelog entries. */
export function gameLog(data = readFrontmatter("games.md")): { entries: LogEntry[]; items: MediaItem[] } {
    const playing = (Array.isArray(data.currentlyPlaying) ? data.currentlyPlaying : []) as GameData[];
    const done = (Array.isArray(data.recentlyCompleted) ? data.recentlyCompleted : []) as GameData[];
    const entries: LogEntry[] = [
        ...playing.map((g) => ({ category: "games" as const, date: dateish(g.since), verb: "Playing", title: g.title, detail: g.platform, imageUrl: g.coverUrl })),
        ...done.map((g) => ({ category: "games" as const, date: dateish(g.finished), verb: "Finished", title: g.title, detail: [g.platform, g.rating ? `${g.rating}/10` : ""].filter(Boolean).join(" · "), imageUrl: g.coverUrl })),
    ];
    const items: MediaItem[] = [...playing, ...done].map((g, i) => ({ id: `game-${i}`, title: g.title, subtitle: g.platform, imageUrl: g.coverUrl }));
    return { entries, items };
}

/** AniList entries as dated changelog lines: started, caught up, finished. */
export function animeLog(anime: MediaItem[]): LogEntry[] {
    const out: LogEntry[] = [];
    for (const a of anime) {
        const score = a.rating ? `${a.rating}/10` : undefined;
        if (a.status === "COMPLETED") {
            out.push({ category: "anime", date: a.completedAt ?? a.updatedAt, verb: "Finished", title: a.title, detail: score, url: a.url, imageUrl: a.imageUrl });
        } else if (a.status === "CURRENT") {
            const ep = a.progress?.current ? `Episode ${a.progress.current}${a.progress.total ? ` of ${a.progress.total}` : ""}` : undefined;
            out.push({ category: "anime", date: a.updatedAt ?? a.startedAt, verb: "Watching", title: a.title, detail: ep, url: a.url, imageUrl: a.imageUrl });
        } else if (a.status === "DROPPED" || a.status === "PAUSED") {
            out.push({ category: "anime", date: a.updatedAt, verb: a.status === "PAUSED" ? "Paused" : "Dropped", title: a.title, url: a.url, imageUrl: a.imageUrl });
        }
    }
    return out;
}

/** Count labels, biggest first. */
export function tally(labels: string[], limit = 8): Bar[] {
    const counts = new Map<string, number>();
    for (const l of labels) counts.set(l, (counts.get(l) ?? 0) + 1);
    return [...counts.entries()]
        .map(([label, value]) => ({ label, value }))
        .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label))
        .slice(0, limit);
}

/** Newest first; undated entries keep their order at the end. */
export function sortLog(entries: LogEntry[]): LogEntry[] {
    const dated = entries.filter((e) => e.date).sort((a, b) => (b.date! > a.date! ? 1 : b.date! < a.date! ? -1 : 0));
    return [...dated, ...entries.filter((e) => !e.date)];
}

export async function getInterests(): Promise<InterestsData> {
    const [month, half, allTime, artists, anime, movies] = await Promise.all([
        getSpotifyTopTracks("short_term"),
        getSpotifyTopTracks("medium_term"),
        getSpotifyTopTracks("long_term"),
        getSpotifyTopArtists("medium_term"),
        getAniListCurrentlyWatching("vector30"),
        getTmdbRecentlyWatched(),
    ]);
    const games = gameLog();
    const extra = readFrontmatter("interests.md");

    const manual: LogEntry[] = (Array.isArray(extra.log) ? extra.log : [])
        .filter((l: { category?: unknown; text?: unknown }) => isCategory(l.category) && typeof l.text === "string")
        .map((l: { category: Category; text: string; date?: unknown; url?: string }) => ({ category: l.category, date: dateish(l.date), verb: "", title: l.text, url: l.url }));

    const movieLog: LogEntry[] = movies.slice(0, 12).map((m) => ({ category: "movies", verb: "Watched", title: m.title, detail: m.subtitle, url: m.url, imageUrl: m.imageUrl }));

    const picks: Pick[] = (Array.isArray(extra.picks) ? extra.picks : []).filter(
        (p: Partial<Pick>) => isCategory(p.category) && typeof p.title === "string" && typeof p.reason === "string" && p.reason.trim() !== "",
    );
    const photos: Photo[] = (Array.isArray(extra.photos) ? extra.photos : []).filter(
        (p: Partial<Photo>) => typeof p.src === "string" && p.src.startsWith("/") && fs.existsSync(path.join(process.cwd(), "public", p.src)),
    ).map((p: Photo) => ({ ...p, date: dateish(p.date), alt: p.alt || p.caption || "Photo by Vatsal Vora" }));

    const artistGenres = artists.flatMap((a) => a.genres);
    const musicIsGenres = artistGenres.length >= 5;
    const artistCounts = [...month, ...half, ...allTime].flatMap((t) => (t.subtitle ?? "").split(", ").filter(Boolean));

    return {
        music: [
            { label: "Last 4 weeks", tracks: month.slice(0, 5) },
            { label: "Last 6 months", tracks: half.slice(0, 5) },
            { label: "All time", tracks: allTime.slice(0, 5) },
        ],
        log: sortLog([...animeLog(anime), ...games.entries, ...movieLog, ...manual]),
        picks,
        photos,
        taste: {
            music: musicIsGenres ? tally(artistGenres) : tally(artistCounts),
            musicIsGenres,
            anime: tally(anime.flatMap((a) => a.genres ?? [])),
            screen: tally(movies.flatMap((m) => m.genres ?? [])),
        },
        raw: { tracks: half, anime, movies, games: games.items },
    };
}
