import fs from "fs";
import path from "path";
import matter from "gray-matter";

import LLMWrapper from "@/components/LLMWrapper";
import { getSpotifyTopTracks } from "@/lib/spotify";
import { getTmdbRecentlyWatched } from "@/lib/tmdb";
import { getAniListCurrentlyWatching } from "@/lib/anilist";
import type { MediaItem } from "@/components/MediaGrid";
import { ConsoleShelf } from "@/components/interests/ConsoleShelf";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/Liner";

export const metadata = pageMetadata({
    path: "/interests",
    title: "Interests",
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
            <div className="container mx-auto px-4 max-w-6xl pt-28 pb-24 space-y-12">
                <PageHeader
                    eyebrow="Off the clock"
                    title="Interests"
                    intro="What I'm listening to, watching and playing right now, pulled live from Spotify, AniList, TMDB and my games list."
                />

                <ConsoleShelf
                    shelves={[
                        { id: "music", label: "Music", verb: "On repeat", items: topTracks },
                        { id: "anime", label: "Anime", verb: "Watching now", items: anime },
                        { id: "movies", label: "Movies & TV", verb: "Recently watched", items: movies },
                        { id: "games", label: "Games", verb: "Playing", items: games },
                    ]}
                />
            </div>
        </LLMWrapper>
    );
}
