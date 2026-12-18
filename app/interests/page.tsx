import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { Music, Film, Gamepad2, Tv } from "lucide-react";

import LLMWrapper from "@/components/LLMWrapper";
import { getSpotifyTopTracks } from "@/lib/spotify";
import { getTmdbRecentlyWatched } from "@/lib/tmdb";
import { getAniListCurrentlyWatching } from "@/lib/anilist";
import MediaGrid, { MediaItem } from "@/components/MediaGrid";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
    path: "/interests",
    title: "Interests & Tracker",
    description: "What Vatsal Vora is currently listening to, watching and playing.",
});


// --- Local File Fetcher ---
function getGamesData(): MediaItem[] {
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

export default async function InterestsPage() {
    const topTracks = await getSpotifyTopTracks();
    const movies = await getTmdbRecentlyWatched();
    const anime = await getAniListCurrentlyWatching("vector30");
    const games = getGamesData();

    const llmMarkdown = `
# Engineering The Interests Dashboard

This dashboard is a live-tracking aggregator that fuses data from three distinct external REST APIs alongside a local, parsed Markdown database, acting as a real-time reflection of my digital footprint.

### 🎧 Spotify Web API (OAuth 2.0)
The top tracks section authenticates securely to Spotify using a Refresh Token flow, hitting the '/me/top/tracks' endpoint to pull a high-fidelity list of my most listened-to audio.

### 🍿 TMDB & AniList (GraphQL & REST)
My watched media is synced via two massive databases:
1. **TMDB (The Movie Database):** REST API fetching my recently logged films and TV shows.
2. **AniList:** A GraphQL query pulling my active watch statuses for Japanese Animation.

### 🎮 Local Markdown (Gray-Matter)
My gaming backlog is maintained in a local 'games.md' file. At build/request time, Next.js utilizes 'fs' to read the file and 'gray-matter' to parse the YAML frontmatter, aggressively typed into a 'MediaItem' interface.

*Raw Data Feed:*
- **Music**: ${topTracks.map(t => typeof t.title === 'string' ? t.title + ' by ' + t.subtitle : '').join(', ')}
- **Movies**: ${movies.map(m => typeof m.title === 'string' ? m.title : '').join(', ')}
- **Anime**: ${anime.map(a => typeof a.title === 'string' ? a.title : '').join(', ')}
- **Games**: ${games.map(g => typeof g.title === 'string' ? g.title : '').join(', ')}
  `;

    return (
        <LLMWrapper llmContent={llmMarkdown}>
            <div className="container mx-auto px-4 max-w-5xl pt-24 pb-16 space-y-20">
                <header className="space-y-4">
                    <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Interests & Tracking</h1>
                    <p className="text-lg text-zinc-600 dark:text-zinc-400 text-pretty">
                        A live look at what I&apos;m listening to, watching, and playing right now.
                    </p>
                </header>

                {/* Music Section */}
                <section>
                    <MediaGrid
                        title="Spotify Top Tracks"
                        icon={<Music className="text-purple-500" />}
                        items={topTracks}
                        exportName="vatsal_music.json"
                        layout="list"
                    />
                </section>

                {/* Anime Section */}
                <section>
                    <MediaGrid
                        title="Anime"
                        icon={<Tv className="text-purple-500" />}
                        items={anime}
                        exportName="vatsal_anime.json"
                    />
                </section>

                {/* Movies & TV Section */}
                <section>
                    <MediaGrid
                        title="Movies & TV"
                        icon={<Film className="text-purple-500" />}
                        items={movies}
                        exportName="vatsal_movies.json"
                    />
                </section>

                {/* Games Section */}
                <section>
                    <MediaGrid
                        title="Games"
                        icon={<Gamepad2 className="text-orange-500" />}
                        items={games}
                        exportName="vatsal_games.json"
                    />
                </section>

            </div>
        </LLMWrapper>
    );
}
