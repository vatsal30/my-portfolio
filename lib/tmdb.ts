import { MediaItem } from "@/components/MediaGrid";

const TMDB_READ_TOKEN = process.env.TMDB_READ_TOKEN;
const LIST_ID = "8636537";

// TMDB's fixed genre ids for films and TV (https://developer.themoviedb.org/reference/genre-movie-list).
const GENRES: Record<number, string> = {
    28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy", 80: "Crime", 99: "Documentary", 18: "Drama",
    10751: "Family", 14: "Fantasy", 36: "History", 27: "Horror", 10402: "Music", 9648: "Mystery", 10749: "Romance",
    878: "Science Fiction", 10770: "TV Movie", 53: "Thriller", 10752: "War", 37: "Western", 10759: "Action & Adventure",
    10762: "Kids", 10763: "News", 10764: "Reality", 10765: "Sci-Fi & Fantasy", 10766: "Soap", 10767: "Talk", 10768: "War & Politics",
};

export async function getTmdbRecentlyWatched(): Promise<MediaItem[]> {
    if (!TMDB_READ_TOKEN) return [];

    try {
        // Fetch specific list
        const res = await fetch(`https://api.themoviedb.org/3/list/${LIST_ID}?language=en-US&page=1`, {
            headers: {
                Authorization: `Bearer ${TMDB_READ_TOKEN}`
            },
            next: { revalidate: 3600 }
        });
        const data = await res.json();

        if (!data.items) return [];

        interface TmdbItem {
            id: number;
            title: string;
            release_date?: string;
            poster_path?: string | null;
            vote_average?: number;
            genre_ids?: number[];
        }

        return data.items.map((item: TmdbItem) => ({
            id: item.id,
            title: item.title,
            subtitle: (item.release_date || "").substring(0, 4),
            imageUrl: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : undefined,
            url: `https://www.themoviedb.org/movie/${item.id}`,
            rating: item.vote_average ? item.vote_average.toFixed(1) : undefined,
            genres: (item.genre_ids ?? []).map((g) => GENRES[g]).filter(Boolean),
        }));
    } catch (err) {
        console.error("TMDB Error: ", err);
        return [];
    }
}
