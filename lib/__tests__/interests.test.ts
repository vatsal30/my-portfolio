import { describe, expect, it } from "vitest";
import { animeLog, gameLog, sortLog, tally } from "../interests";

describe("interests changelog", () => {
  it("turns AniList entries into started, watching and finished lines", () => {
    const log = animeLog([
      { id: 1, title: "A", status: "COMPLETED", completedAt: "2026-11-02", rating: 9 },
      { id: 2, title: "B", status: "CURRENT", updatedAt: "2026-12-10", progress: { current: 5, total: 12 } },
      { id: 3, title: "C", status: "PLANNING" },
    ]);
    expect(log.map((e) => `${e.verb} ${e.title} ${e.detail ?? ""}`.trim())).toEqual(["Finished A 9/10", "Watching B Episode 5 of 12"]);
  });

  it("reads games with optional dates", () => {
    const { entries } = gameLog({ currentlyPlaying: [{ title: "G", platform: "PC", since: "2026-12" }], recentlyCompleted: [{ title: "H", finished: "2026-10-01", rating: 8 }] });
    expect(entries.map((e) => [e.verb, e.title, e.date])).toEqual([["Playing", "G", "2026-12"], ["Finished", "H", "2026-10-01"]]);
  });

  it("sorts newest first with undated entries last", () => {
    const sorted = sortLog([
      { category: "movies", verb: "Watched", title: "x" },
      { category: "anime", verb: "", title: "old", date: "2026-01-01" },
      { category: "anime", verb: "", title: "new", date: "2026-12-01" },
    ]);
    expect(sorted.map((e) => e.title)).toEqual(["new", "old", "x"]);
  });

  it("tallies labels biggest first", () => {
    expect(tally(["Drama", "Action", "Drama", "Comedy", "Action", "Drama"], 2)).toEqual([
      { label: "Drama", value: 3 },
      { label: "Action", value: 2 },
    ]);
  });
});
