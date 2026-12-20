"use server";

import { cookies } from "next/headers";
import { updateTag } from "next/cache";
import { RATER_COOKIE, RATER_MAX_AGE, checkPassword, makeToken, raterPassword } from "@/lib/ratings/auth";
import { isSignedIn } from "@/lib/ratings/board";
import { ANIME_TAG, saveAnimeScore } from "@/lib/ratings/anilist";
import { MOVIE_TAG, saveMovieScore } from "@/lib/ratings/tmdb";
import { parseScore } from "@/lib/ratings/verdict";

const COOKIE_OPTS = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict" as const, path: "/interests/ratings" };

export async function signIn(_prev: { error?: string } | undefined, form: FormData): Promise<{ error?: string }> {
  const password = raterPassword();
  if (!password) return { error: "Rating isn't switched on for this site." };
  const input = form.get("password");
  if (typeof input !== "string" || !checkPassword(input, password)) {
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return { error: "That password didn't match." };
  }
  (await cookies()).set(RATER_COOKIE, makeToken(password), { ...COOKIE_OPTS, maxAge: RATER_MAX_AGE });
  return {};
}

export async function signOut(): Promise<void> {
  (await cookies()).delete({ name: RATER_COOKIE, path: COOKIE_OPTS.path });
}

export type RateResult = { ok: true } | { ok: false; error: string };

/** Save a 1–10 score (or null to clear) to AniList or TMDB. Owner only. */
export async function rate(kind: unknown, id: unknown, score: unknown): Promise<RateResult> {
  if (!(await isSignedIn())) return { ok: false, error: "Sign in again to rate." };
  if (kind !== "anime" && kind !== "movie") return { ok: false, error: "Unknown kind." };
  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) return { ok: false, error: "Unknown title." };
  const value = score === null ? null : parseScore(score);
  if (score !== null && value === null) return { ok: false, error: "Scores go from 1 to 10." };
  try {
    if (kind === "anime") {
      await saveAnimeScore(id, value);
      updateTag(ANIME_TAG);
    } else {
      await saveMovieScore(id, value);
      updateTag(MOVIE_TAG);
    }
    return { ok: true };
  } catch (err) {
    console.error("Rating failed:", err);
    return { ok: false, error: kind === "anime" ? "AniList didn't take the score." : "TMDB didn't take the score." };
  }
}
