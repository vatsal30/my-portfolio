/** Types for the ratings tool that client components can import. */
export type Kind = "movie" | "anime";
export type ListKey = "popular" | "top" | "mine" | "search";

export interface Title {
  kind: Kind;
  id: number;
  title: string;
  year?: number;
  imageUrl?: string;
  url: string;
  /** Community score on a 10-point scale (TMDB vote average, AniList average / 10). */
  community?: number;
  /** Vatsal's own score on a 10-point scale, if rated. */
  mine?: number;
  /** When he rated it (ISO date), for the "My ratings" list. */
  ratedAt?: string;
  /** AniList list status (CURRENT, COMPLETED, ...), when the anime is on his list. */
  status?: string;
}
