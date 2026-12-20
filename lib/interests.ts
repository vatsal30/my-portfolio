import fs from "fs";
import path from "path";
import matter from "gray-matter";

import { getSpotifyTopTracks } from "@/lib/spotify";
import { getTmdbRecentlyWatched } from "@/lib/tmdb";
import { getAniListCurrentlyWatching } from "@/lib/anilist";
import type { MediaItem } from "@/components/MediaGrid";

export interface InterestShelf {
    id: "music" | "anime" | "movies" | "games";
    label: string;
    verb: string;
    source: string;
    items: MediaItem[];
}

// --- Local File Fetcher ---
export function getGamesData(): MediaItem[] {
    try {
        const filePath = path.join(process.cwd(), "content", "games.md");
        const fileContents = fs.readFileSync(filePath, "utf8");
        const { data } = matter(fileContents);

        let games: MediaItem[] = [];

        // Combine currently playing and completed into one list
        interface GameData { title: string; platform: string; coverUrl?: string; rating?: number; }

        if (data.currentlyPlaying) {
            games = games.concat(data.currentlyPlaying.map((g: GameData, i: number) => ({
                id: `playing-${i}`,
                title: g.title,
                subtitle: g.platform,
                imageUrl: g.coverUrl,
                rating: "Active"
            })));
        }

        if (data.recentlyCompleted) {
            games = games.concat(data.recentlyCompleted.map((g: GameData, i: number) => ({
                id: `completed-${i}`,
                title: g.title,
                subtitle: g.platform,
                imageUrl: g.coverUrl,
                rating: g.rating ? `${g.rating}/10` : "Done"
            })));
        }

        return games;
    } catch (error) {
        console.error("Error reading games.md", error);
        return [];
    }
}


/** Everything the Interests page shows, one shelf per kind, in display order. */
export async function getInterests(): Promise<InterestShelf[]> {
    const [music, anime, movies] = await Promise.all([
        getSpotifyTopTracks(),
        getAniListCurrentlyWatching("vector30"),
        getTmdbRecentlyWatched(),
    ]);
    return [
        { id: "music", label: "Music", verb: "On repeat", source: "Spotify", items: music },
        { id: "anime", label: "Anime", verb: "Watching", source: "AniList", items: anime },
        { id: "movies", label: "Movies & TV", verb: "Watched", source: "TMDB", items: movies },
        { id: "games", label: "Games", verb: "Playing", source: "games list", items: getGamesData() },
    ];
}
