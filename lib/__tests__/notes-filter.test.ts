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

describe("GitHub GraphQL batching", () => {
  it("asks for each file under its own alias", async () => {
    const { blobQuery } = await import("../github");
    const q = blobQuery(["Learning/Go/a.md", 'Learning/Odd "name".md']);
    expect(q).toContain('f0: object(expression: "HEAD:Learning/Go/a.md")');
    expect(q).toContain('f1: object(expression: "HEAD:Learning/Odd \\"name\\".md")');
    expect(q).toContain('repository(owner: "vatsal30", name: "Obsidian_backup")');
  });

  it("reads the texts back in order, null for anything missing", async () => {
    const { blobTexts } = await import("../github");
    expect(blobTexts({ data: { repository: { f0: { text: "a" }, f1: null, f2: { text: "c" } } } }, 3)).toEqual(["a", null, "c"]);
    expect(blobTexts({ errors: [{}] }, 2)).toEqual([null, null]);
  });
});

describe("buildNotesList", () => {
  it("builds the index from one tree call and one GraphQL call", async () => {
    const { buildNotesList } = await import("../github");
    const calls: string[] = [];
    const realFetch = globalThis.fetch;
    globalThis.fetch = (async (url: string) => {
      calls.push(String(url));
      if (String(url).includes("/git/trees/")) {
        return new Response(JSON.stringify({ tree: [
          { path: "Learning/Go/Channels.md", type: "blob" },
          { path: "Learning/Go/drawing.excalidraw.md", type: "blob" },
          { path: "Learning/SQL/Joins.md", type: "blob" },
          { path: "Private/secret.md", type: "blob" },
        ] }), { status: 200 });
      }
      return new Response(JSON.stringify({ data: { repository: {
        f0: { text: "---\ntitle: Go Channels\ndate: 2026-11-01\n---\nBody about channels." },
        f1: { text: "Joins explained." },
      } } }), { status: 200 });
    }) as typeof fetch;
    try {
      const notes = await buildNotesList();
      expect(calls.filter((c) => c.includes("graphql"))).toHaveLength(1);
      expect(calls).toHaveLength(2); // one tree call, one GraphQL call, no per-file calls
      expect(notes.map((n) => [n.title, n.category, n.date])).toEqual([["Go Channels", "Go", "2026-11-01"], ["Joins", "SQL", ""]]);
    } finally {
      globalThis.fetch = realFetch;
    }
  });
});
