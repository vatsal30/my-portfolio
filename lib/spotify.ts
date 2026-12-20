import { MediaItem } from "@/components/MediaGrid";

const client_id = process.env.SPOTIFY_CLIENT_ID;
const client_secret = process.env.SPOTIFY_CLIENT_SECRET;
const refresh_token = process.env.SPOTIFY_REFRESH_TOKEN;

const TOKEN_ENDPOINT = `https://accounts.spotify.com/api/token`;
const TOP_TRACKS_ENDPOINT = `https://api.spotify.com/v1/me/top/tracks`;
const NOW_PLAYING_ENDPOINT = `https://api.spotify.com/v1/me/player/currently-playing`;

/** Log what Spotify said when a call fails (status and Spotify's own message only, never tokens). */
async function logSpotifyFailure(what: string, res: Response) {
    let detail = "";
    try {
        const body = await res.clone().json();
        detail = body?.error?.message ?? body?.error_description ?? body?.error ?? "";
    } catch {
        /* not JSON */
    }
    console.error(`[Spotify] ${what} failed: HTTP ${res.status}${detail ? ` (${String(detail).slice(0, 200)})` : ""}`);
}

const getAccessToken = async () => {
    const basic = Buffer.from(`${client_id}:${client_secret}`).toString('base64');
    const response = await fetch(TOKEN_ENDPOINT, {
        method: 'POST',
        headers: {
            Authorization: `Basic ${basic}`,
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
            grant_type: 'refresh_token',
            refresh_token: refresh_token || '',
        }),
    });
    if (!response.ok) await logSpotifyFailure("token refresh", response);
    return response.json();
};

export const getNowPlaying = async () => {
    if (!refresh_token) return null;
    try {
        const { access_token } = await getAccessToken();
        return fetch(NOW_PLAYING_ENDPOINT, {
            headers: {
                Authorization: `Bearer ${access_token}`
            },
            cache: 'no-store'
        });
    } catch {
        return null;
    }
};

export type SpotifyRange = "short_term" | "medium_term" | "long_term";

export const getSpotifyTopTracks = async (range: SpotifyRange = "medium_term"): Promise<MediaItem[]> => {
    if (!refresh_token) return [];

    try {
        const { access_token } = await getAccessToken();
        const res = await fetch(`${TOP_TRACKS_ENDPOINT}?time_range=${range}&limit=10`, {
            headers: {
                Authorization: `Bearer ${access_token}`
            },
            next: { revalidate: 3600 }
        });

        if (!res.ok) {
            await logSpotifyFailure(`top tracks (${range})`, res);
            return [];
        }
        const data = await res.json();

        if (!data.items) return [];

        interface SpotifyTrack {
            id: string;
            name: string;
            duration_ms: number;
            artists: { name: string }[];
            album: { images: { url: string }[] };
            external_urls: { spotify: string };
            popularity: number;
        }

        return data.items.map((track: SpotifyTrack) => {
            const min = Math.floor(track.duration_ms / 60000);
            const sec = ((track.duration_ms % 60000) / 1000).toFixed(0);

            return {
                id: track.id,
                title: track.name,
                subtitle: track.artists.map((_artist) => _artist.name).join(', '),
                url: track.external_urls.spotify,
                imageUrl: track.album.images?.[0]?.url,
                duration: `${min}:${Number(sec) < 10 ? '0' : ''}${sec}`,
                popularity: track.popularity
            };
        });
    } catch (e) {
        console.error("Error fetching Spotify.", e);
        return [];
    }
}

/** Top artists for a time range, with the genres Spotify lists for them (may be empty). */
export const getSpotifyTopArtists = async (range: SpotifyRange = "medium_term"): Promise<{ name: string; genres: string[]; url?: string }[]> => {
    if (!refresh_token) return [];
    try {
        const { access_token } = await getAccessToken();
        const res = await fetch(`https://api.spotify.com/v1/me/top/artists?time_range=${range}&limit=20`, {
            headers: { Authorization: `Bearer ${access_token}` },
            next: { revalidate: 3600 },
        });
        if (!res.ok) {
            await logSpotifyFailure(`top artists (${range})`, res);
            return [];
        }
        const data = await res.json();
        if (!Array.isArray(data.items)) return [];
        return data.items.map((a: { name: string; genres?: string[]; external_urls?: { spotify?: string } }) => ({
            name: a.name,
            genres: a.genres ?? [],
            url: a.external_urls?.spotify,
        }));
    } catch (e) {
        console.error("Error fetching Spotify top artists.", e);
        return [];
    }
};
