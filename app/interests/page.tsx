import Link from "next/link";
import LLMWrapper from "@/components/LLMWrapper";
import { pageMetadata } from "@/lib/seo";
import { PageHeader, SectionHeader } from "@/components/ui/Liner";
import { getInterests } from "@/lib/interests";
import { Changelog } from "@/components/interests/Changelog";
import { Picks } from "@/components/interests/Picks";
import { PhotoJournal } from "@/components/interests/PhotoJournal";
import { TasteMap } from "@/components/interests/TasteMap";
import { NowPlayingStatus } from "@/components/interests/NowPlayingStatus";

export const metadata = pageMetadata({
    path: "/interests",
    title: "Interests",
    description: "What Vatsal Vora is listening to, watching and playing: a changelog, recommendations, photos and a taste map.",
});

export default async function InterestsPage() {
    const data = await getInterests();
    const { tracks: topTracks, movies, anime, games } = data.raw;
    let n = 0;
    const idx = () => String(++n).padStart(2, "0");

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
            <div className="container mx-auto px-4 max-w-6xl pt-28 pb-32 space-y-24">
                <div className="space-y-5">
                    <PageHeader
                        eyebrow="Off the clock"
                        title="Interests"
                        intro="What I'm listening to, watching and playing, kept like a changelog. It updates itself from Spotify, AniList, TMDB and my games list."
                    />
                    <NowPlayingStatus />
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                        Looking for something to watch?{" "}
                        <Link href="/interests/ratings" className="font-medium text-purple-700 underline-offset-4 hover:underline dark:text-purple-300">
                            See my ratings of popular films and anime
                        </Link>
                    </p>
                </div>

                <section aria-labelledby="log-heading">
                    <SectionHeader index={idx()} label="Changelog" id="log-heading" title="What changed lately" />
                    <Changelog music={data.music} log={data.log} />
                </section>

                {data.picks.length > 0 && (
                    <section aria-labelledby="picks-heading">
                        <SectionHeader index={idx()} label="Recommendations" id="picks-heading" title="If you only try a few" />
                        <Picks picks={data.picks} />
                    </section>
                )}

                {data.photos.length > 0 && (
                    <section aria-labelledby="photos-heading">
                        <SectionHeader index={idx()} label="Photo journal" id="photos-heading" title="Photos I have taken" />
                        <PhotoJournal photos={data.photos} />
                    </section>
                )}

                <section aria-labelledby="taste-heading">
                    <SectionHeader index={idx()} label="Taste map" id="taste-heading" title="What it all adds up to" />
                    <TasteMap {...data.taste} />
                </section>
            </div>
        </LLMWrapper>
    );
}
