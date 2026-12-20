import { myAnime } from "@/lib/ratings/anilist";
import { myMovies } from "@/lib/ratings/tmdb";
import { toCsv } from "@/lib/ratings/merge";

/** Every rated film and anime as one CSV, a portable copy of the record kept on TMDB and AniList. */
export async function GET() {
  const [anime, movies] = await Promise.all([myAnime(), myMovies()]);
  const rows = [...movies.values(), ...anime.values()].filter((t) => t.mine).sort((a, b) => (b.ratedAt ?? "").localeCompare(a.ratedAt ?? ""));
  return new Response(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="vatsal-ratings.csv"',
      "Cache-Control": "public, max-age=0, s-maxage=600",
    },
  });
}
