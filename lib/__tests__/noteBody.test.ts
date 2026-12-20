import { describe, expect, it } from "vitest";
import { headingId, readingMinutes, resolveEmbeds, resolveWikiLinks, splitTitle, tableOfContents } from "../noteBody";

describe("splitTitle", () => {
  it("drops a leading heading that repeats the frontmatter title", () => {
    expect(splitTitle("\n# SQL Basics\n\n## SELECT", "SQL Basics", "learning-sql-basics")).toEqual({ title: "SQL Basics", body: "## SELECT" });
  });
  it("uses the first heading when there is no frontmatter title", () => {
    expect(splitTitle("# Channels\nbody", undefined, "learning-channels")).toEqual({ title: "Channels", body: "body" });
  });
  it("keeps a leading heading that says something different", () => {
    const r = splitTitle("# Overview\nbody", "Go Channels", "x");
    expect(r.title).toBe("Go Channels");
    expect(r.body).toBe("# Overview\nbody");
  });
  it("falls back to the slug", () => {
    expect(splitTitle("no heading", undefined, "learning-go-basics").title).toBe("learning go basics");
  });
});

describe("resolveWikiLinks", () => {
  const notes = [
    { slug: "learning-joins", title: "SQL Joins", path: "Learning/SQL/JOINs.md" },
    { slug: "learning-aggregates", title: "Aggregates", path: "Learning/SQL/Aggregates.md" },
  ];

  it("links published notes by file name or title, keeping aliases", () => {
    expect(resolveWikiLinks("See [[JOINs]] and [[SQL Joins|joins]].", notes)).toBe(
      "See [JOINs](/notes/learning-joins) and [joins](/notes/learning-joins).",
    );
    expect(resolveWikiLinks("[[aggregates#GROUP BY]]", notes)).toBe("[aggregates](/notes/learning-aggregates)");
  });

  it("turns links to unpublished notes into plain text", () => {
    expect(resolveWikiLinks("- [[SQL for Interviews]] — prep", notes)).toBe("- SQL for Interviews — prep");
    expect(resolveWikiLinks("[[Job Switch/Plan|my plan]]", notes)).toBe("my plan");
  });

  it("handles folder paths, same-note headings and table-cell pipes", () => {
    expect(resolveWikiLinks("[[Learning/SQL/JOINs|joins]]", notes)).toBe("[joins](/notes/learning-joins)");
    expect(resolveWikiLinks("[[#Phase 6|Phase six]] and [[#Setup]]", notes)).toBe("Phase six and Setup");
    expect(resolveWikiLinks("| [[JOINs\\|joins]] |", notes)).toBe("| [joins](/notes/learning-joins) |");
  });

  it("leaves embeds and code alone", () => {
    expect(resolveWikiLinks("![[diagram.png]]", notes)).toBe("![[diagram.png]]");
    expect(resolveWikiLinks("use `[[JOINs]]` literally", notes)).toBe("use `[[JOINs]]` literally");
    const fenced = "```md\n[[JOINs]]\n```\nafter [[JOINs]]";
    expect(resolveWikiLinks(fenced, notes)).toBe("```md\n[[JOINs]]\n```\nafter [JOINs](/notes/learning-joins)");
  });
});

describe("resolveEmbeds", () => {
  const notes = [{ slug: "learning-joins", title: "SQL Joins", path: "Learning/SQL/JOINs.md" }];
  it("turns images and drawings into a short marker and note embeds into a link", () => {
    expect(resolveEmbeds("![[Pasted image 1.png]]", notes)).toBe("*(Diagram from the original note, not shown here.)*");
    expect(resolveEmbeds("![[diagrams/URL Shortener.excalidraw|800]]", notes)).toBe("*(Diagram from the original note, not shown here.)*");
    expect(resolveEmbeds("![[JOINs]]", notes)).toBe("See: [SQL Joins](/notes/learning-joins)");
    expect(resolveEmbeds("![[Private plan]]", notes)).toBe("");
    expect(resolveEmbeds("`![[x.png]]`", notes)).toBe("`![[x.png]]`");
  });
});

describe("tableOfContents", () => {
  it("lists h2 and h3 outside code with unique ids", () => {
    const body = "## Why it's asked?\n### `Is` vs `As`\n```md\n## not a heading\n```\n## Why it's asked?";
    expect(tableOfContents(body)).toEqual([
      { id: "why-its-asked", text: "Why it's asked?", depth: 2 },
      { id: "is-vs-as", text: "Is vs As", depth: 3 },
      { id: "why-its-asked-2", text: "Why it's asked?", depth: 2 },
    ]);
    expect(headingId("1. Problem & Why")).toBe("1-problem-why");
  });
  it("estimates reading time", () => {
    expect(readingMinutes("word ".repeat(440))).toBe(2);
  });
});
