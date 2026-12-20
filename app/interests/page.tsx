import LLMWrapper from "@/components/LLMWrapper";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/Liner";
import { PlayerProfile } from "@/components/interests/PlayerProfile";
import { getInterests, getProfileExtras } from "@/lib/interests";
import { getNotesList } from "@/lib/github";
import { calculators } from "@/lib/finance/catalog";
import { careerStart, yearsOfExperience } from "@/content/career";

export const metadata = pageMetadata({
    path: "/interests",
    title: "Interests",
    description: "What Vatsal Vora is currently listening to, watching and playing, as a game-style player profile.",
});

/** Share of the current career year already done, for the XP bar. */
function levelProgress(now = new Date()): number {
    const start = careerStart();
    const months = (now.getFullYear() - start.year) * 12 + (now.getMonth() + 1 - start.month);
    return (((months % 12) + 12) % 12) / 12;
}

export default async function InterestsPage() {
    const [shelves, notes] = await Promise.all([getInterests(), getNotesList()]);
    const { gear, achievements } = getProfileExtras();
    const byId = Object.fromEntries(shelves.map((s) => [s.id, s.items]));
    const topTracks = byId.music ?? [];
    const movies = byId.movies ?? [];
    const anime = byId.anime ?? [];
    const games = byId.games ?? [];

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
            <div className="container mx-auto px-4 max-w-6xl pt-28 pb-32 space-y-12">
                <PageHeader
                    eyebrow="Off the clock"
                    title="Interests"
                    intro="My off-hours as a player profile: what I'm playing, watching and listening to, pulled live from Spotify, AniList, TMDB and my games list."
                />
                <PlayerProfile
                    shelves={shelves}
                    gear={gear}
                    achievements={achievements}
                    level={yearsOfExperience()}
                    levelProgress={levelProgress()}
                    notesCount={notes.length}
                    calculatorsCount={calculators.length}
                />
            </div>
        </LLMWrapper>
    );
}
