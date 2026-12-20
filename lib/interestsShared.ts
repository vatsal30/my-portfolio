/** Types and labels for the Interests page that client components can import (no fs). */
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
