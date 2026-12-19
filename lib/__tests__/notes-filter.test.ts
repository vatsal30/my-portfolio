import { describe, expect, it } from "vitest";
import { isPublishedNotePath } from "../github";

describe("isPublishedNotePath", () => {
  it("publishes technical notes", () => {
    expect(isPublishedNotePath("Learning/Go/Channels.md")).toBe(true);
    expect(isPublishedNotePath("Learning/Concurrency Deep Dive.md")).toBe(true);
    expect(isPublishedNotePath("Interview Prep/Content/System Design/Caching.md")).toBe(true);
  });

  it("keeps plans, trackers, job search and personal folders out", () => {
    for (const path of [
      "Interview Prep/Job Switch/Plan.md",
      "Interview Prep/Behavioral & Past Projects/Story.md",
      "Interview Prep/Weekly Tracker/Week 1.md",
      "Interview Prep/Main Plan.md",
      "Learning/Tracking/Progress.md",
      "Life/Anything.md",
      "Archive/Old.md",
      "raw/Clipped article.md",
      "Projects/index.md",
      "Private/Secret.md",
      "log.md",
      "CLAUDE.md",
    ]) {
      expect(isPublishedNotePath(path), path).toBe(false);
    }
  });

  it("skips CLAUDE.md, hidden folders and non-markdown files inside published folders", () => {
    expect(isPublishedNotePath("Learning/CLAUDE.md")).toBe(false);
    expect(isPublishedNotePath("Learning/.obsidian/workspace.md")).toBe(false);
    expect(isPublishedNotePath("Learning/Go/diagram.png")).toBe(false);
  });
});
