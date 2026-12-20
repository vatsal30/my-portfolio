import { describe, expect, it } from "vitest";
import { parseScore, verdictFor } from "../ratings/verdict";
import { checkPassword, makeToken, raterPassword, verifyToken, RATER_MAX_AGE } from "../ratings/auth";
import { animeScores, animeTitle } from "../ratings/anilist";
import { movieTitle, ratedMovie } from "../ratings/tmdb";
import { summarize, toCsv, withMine } from "../ratings/merge";

describe("verdicts", () => {
  it("maps 1–10 to the four Moctale-style verdicts", () => {
    expect([1, 4, 5, 6, 7, 8, 9, 10].map((s) => verdictFor(s)?.label)).toEqual(["Skip", "Skip", "Timepass", "Timepass", "Go For It", "Go For It", "Perfection", "Perfection"]);
  });
  it("puts decimals in the band of their whole number and ignores empty scores", () => {
    expect(verdictFor(6.9)?.label).toBe("Timepass");
    expect(verdictFor(8.5)?.label).toBe("Go For It");
    expect(verdictFor(0)).toBeUndefined();
    expect(verdictFor(undefined)).toBeUndefined();
  });
  it("accepts only whole scores from 1 to 10", () => {
    expect(parseScore(7)).toBe(7);
    expect(parseScore("10")).toBe(10);
    expect([0, 11, 7.5, "x", null].map(parseScore)).toEqual([null, null, null, null, null]);
  });
});

describe("owner sign-in", () => {
  const pw = "correct horse battery";
  it("is off without a long enough password", () => {
    expect(raterPassword({})).toBeUndefined();
    expect(raterPassword({ RATER_PASSWORD: "short" })).toBeUndefined();
    expect(raterPassword({ RATER_PASSWORD: pw })).toBe(pw);
  });
  it("checks the password", () => {
    expect(checkPassword(pw, pw)).toBe(true);
    expect(checkPassword("nope", pw)).toBe(false);
  });
  it("accepts its own cookie and rejects tampered, expired or re-keyed ones", () => {
    const now = Date.UTC(2026, 11, 20);
    const token = makeToken(pw, now);
    expect(verifyToken(token, pw, now)).toBe(true);
    expect(verifyToken(token, "another long password", now)).toBe(false);
    expect(verifyToken(token.replace(/^\d+/, (e) => String(Number(e) + 1)), pw, now)).toBe(false);
    expect(verifyToken(token, pw, now + (RATER_MAX_AGE + 1) * 1000)).toBe(false);
    expect(verifyToken(undefined, pw, now)).toBe(false);
    expect(verifyToken("garbage", pw, now)).toBe(false);
  });
});

describe("sources", () => {
  it("reads AniList media and his list", () => {
    const media = { id: 5, title: { english: null, romaji: "Romaji" }, coverImage: { large: "c.jpg" }, seasonYear: 2024, averageScore: 86, siteUrl: "https://anilist.co/anime/5" };
    expect(animeTitle(media)).toMatchObject({ kind: "anime", id: 5, title: "Romaji", year: 2024, community: 8.6 });
    const mine = animeScores([{ entries: [{ mediaId: 5, score: 9, status: "COMPLETED", updatedAt: 1766188800, media }, { mediaId: 6, score: 0, status: "PLANNING", updatedAt: null, media: { ...media, id: 6 } }] }]);
    expect(mine.get(5)).toMatchObject({ mine: 9, status: "COMPLETED", ratedAt: "2025-12-20" });
    expect(mine.get(6)?.mine).toBeUndefined();
  });
  it("reads TMDB films and rated films", () => {
    expect(movieTitle({ id: 1, title: "F", release_date: "2010-07-16", poster_path: "/p.jpg", vote_average: 8.37, vote_count: 10 })).toMatchObject({ year: 2010, community: 8.4, imageUrl: "https://image.tmdb.org/t/p/w185/p.jpg" });
    expect(movieTitle({ id: 2, title: "G", vote_average: 0, vote_count: 0 }).community).toBeUndefined();
    expect(ratedMovie({ id: 3, title: "H", rating: 7, account_rating: { value: 7.5, created_at: "2026-12-01T10:00:00Z" } })).toMatchObject({ mine: 7.5, ratedAt: "2026-12-01" });
  });
});

describe("merge and export", () => {
  const a = { kind: "movie" as const, id: 1, title: "A", url: "u1" };
  const b = { kind: "movie" as const, id: 2, title: "=B, the sequel", url: "u2" };
  it("attaches his score to public lists", () => {
    const merged = withMine([a, b], new Map([[2, { ...b, mine: 9, ratedAt: "2026-12-01" }]]));
    expect(merged.map((t) => t.mine)).toEqual([undefined, 9]);
  });
  it("counts verdicts", () => {
    expect(summarize([{ ...a, mine: 3 }, { ...b, mine: 9 }, { ...b, mine: 10 }]).map((c) => c.count)).toEqual([1, 0, 0, 2]);
  });
  it("writes safe CSV", () => {
    const csv = toCsv([{ ...b, mine: 9, year: 2020 }]);
    expect(csv.split("\n")[1]).toBe(`movie,2,"'=B, the sequel",2020,9,Perfection,,,u2`);
  });
});
