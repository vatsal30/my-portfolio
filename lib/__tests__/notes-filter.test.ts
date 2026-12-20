import { describe, expect, it } from "vitest";
import { assignNoteSlugs, canonicalCategories, isPublishedNotePath, noteCategory } from "../github";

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
    expect(isPublishedNotePath("Interview Prep/Content/System Design/diagrams/Uber.excalidraw.md")).toBe(false);
  });
});

describe("noteCategory", () => {
  it("uses the first folder inside the published area", () => {
    expect(noteCategory("Learning/Go/Channels.md")).toBe("Go");
    expect(noteCategory("Learning/AI & ML/Agents/ReAct.md")).toBe("AI & ML");
    expect(noteCategory("Interview Prep/Content/System Design/Databases/Redis.md")).toBe("System Design");
  });

  it("falls back to the vault's top folder for files in the published root", () => {
    expect(noteCategory("Learning/Concurrency Deep Dive.md")).toBe("Learning");
    expect(noteCategory("Interview Prep/Content/index.md")).toBe("Interview Prep");
  });
});

describe("assignNoteSlugs", () => {
  it("keeps the old slug for unique names", () => {
    const slugs = assignNoteSlugs(["Learning/Go/Channels.md", "Interview Prep/Content/DSA/Graphs.md"]);
    expect(slugs.get("Learning/Go/Channels.md")).toBe("learning-channels");
    expect(slugs.get("Interview Prep/Content/DSA/Graphs.md")).toBe("interview-prep-graphs");
  });

  it("gives clashing names unique slugs and lets the first keep the old one", () => {
    const paths = [
      "Learning/SQL/Basics.md",
      "Learning/Go/Basics.md",
      "Learning/AWS/index.md",
      "Learning/AI & ML/index.md",
      "Interview Prep/Content/index.md",
      "Interview Prep/Content/DSA/index.md",
      "Interview Prep/Content/System Design/GenAI/index.md",
    ];
    const slugs = assignNoteSlugs(paths);
    expect(new Set(slugs.values()).size).toBe(paths.length);
    expect(slugs.get("Learning/Go/Basics.md")).toBe("learning-basics");
    expect(slugs.get("Learning/SQL/Basics.md")).toBe("learning-sql-basics");
    expect(slugs.get("Learning/AI & ML/index.md")).toBe("learning-index");
    expect(slugs.get("Learning/AWS/index.md")).toBe("learning-aws-index");
    expect(slugs.get("Interview Prep/Content/DSA/index.md")).toBe("interview-prep-index");
    expect(slugs.get("Interview Prep/Content/System Design/GenAI/index.md")).toBe("interview-prep-system-design-genai-index");
  });

  it("is stable regardless of input order", () => {
    const a = ["Learning/Go/Basics.md", "Learning/SQL/Basics.md"];
    expect([...assignNoteSlugs(a).entries()].sort()).toEqual([...assignNoteSlugs([...a].reverse()).entries()].sort());
  });
});

describe("canonicalCategories", () => {
  it("merges folders that differ only by case, using the more common spelling", () => {
    const pick = canonicalCategories(["FrontEnd", "Frontend", "Frontend", "Go"]);
    expect(pick("FrontEnd")).toBe("Frontend");
    expect(pick("Frontend")).toBe("Frontend");
    expect(pick("Go")).toBe("Go");
  });
});
