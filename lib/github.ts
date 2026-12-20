// GitHub API helper
import matter from "gray-matter";
import { unstable_cache } from "next/cache";

const GITHUB_USERNAME = "vatsal30";
const NOTES_REPO = "vatsal30/Obsidian_backup";

export interface Repository {
  id: number;
  name: string;
  description: string;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  language: string;
  homepage: string;
}

export async function getRepositories(): Promise<Repository[]> {
  try {
    const res = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`,
      {
        next: { revalidate: 3600 }, // Cache for 1 hour
      },
    );

    if (!res.ok) {
      throw new Error("Failed to fetch repositories");
    }

    const repos: Repository[] = await res.json();
    const featuredNames = [
      "Melanoma-Detection",
      "leetcode",
      "my-portfolio",
      "2048-game-clone",
    ];
    return repos.filter((repo) => featuredNames.includes(repo.name));
  } catch (error) {
    console.error("Error fetching repositories:", error);
    return [];
  }
}

export interface NoteMeta {
  slug: string;
  title: string;
  date: string;
  category: string;
  excerpt?: string;
  path: string;
  tags?: string[];
}

const slugify = (text: string) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-") // Replace spaces with -
    .replace(/[^\w-]+/g, "") // Remove all non-word chars
    .replace(/--+/g, "-") // Replace multiple - with single -
    .replace(/^-+/, "") // Trim - from start of text
    .replace(/-+$/, ""); // Trim - from end of text
};

const getHeaders = (isRaw = false) => {
  const headers: Record<string, string> = {
    Accept: isRaw
      ? "application/vnd.github.v3.raw"
      : "application/vnd.github.v3+json",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
};

/**
 * Only these vault folders are published. Everything else (plans, trackers,
 * job search, personal notes, clipped articles, Private/) stays out.
 */
const PUBLISHED_PREFIXES = ["Learning/", "Interview Prep/Content/"];
const EXCLUDED_PREFIXES = ["Learning/Tracking/"];

/** True when a vault path should appear in the public digital garden. */
export function isPublishedNotePath(path: string): boolean {
  if (!path.endsWith(".md")) return false;
  const parts = path.split("/");
  if (parts.some((p) => p.startsWith("."))) return false;
  if (parts[parts.length - 1].toUpperCase() === "CLAUDE.MD") return false;
  // Excalidraw drawings are stored as .excalidraw.md but hold drawing data, not readable text.
  if (path.toLowerCase().endsWith(".excalidraw.md")) return false;
  if (EXCLUDED_PREFIXES.some((prefix) => path.startsWith(prefix))) return false;
  return PUBLISHED_PREFIXES.some((prefix) => path.startsWith(prefix));
}

/** Path segment after the published prefix, e.g. "Learning/Go/x.md" → ["Go", "x.md"]. */
function publishedRest(path: string): string[] {
  const prefix = PUBLISHED_PREFIXES.find((p) => path.startsWith(p)) ?? "";
  return path.slice(prefix.length).split("/");
}

/**
 * Category shown in the notes filter: the first folder inside the published area
 * ("Learning/Go/x.md" → "Go", "Interview Prep/Content/System Design/…" → "System Design").
 * Files sitting directly in the published root use the vault's top folder.
 */
export function noteCategory(path: string): string {
  const rest = publishedRest(path);
  return rest.length > 1 ? rest[0] : path.split("/")[0];
}

/**
 * Folders that differ only in letter case ("FrontEnd" vs "Frontend") become one category,
 * spelled the way most notes spell it.
 */
export function canonicalCategories(categories: string[]): (category: string) => string {
  const counts = new Map<string, Map<string, number>>();
  for (const c of categories) {
    const byCase = counts.get(c.toLowerCase()) ?? new Map<string, number>();
    byCase.set(c, (byCase.get(c) ?? 0) + 1);
    counts.set(c.toLowerCase(), byCase);
  }
  return (category) => {
    const byCase = counts.get(category.toLowerCase());
    if (!byCase) return category;
    return [...byCase.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
  };
}

/**
 * One unique URL slug per note path. The slug is "<top folder>-<file name>", which is what
 * every note had before; when two files share a name in different subfolders, the first one
 * (in sorted path order) keeps that slug so existing links still work, and the others get
 * their subfolders added: "Learning/SQL/Basics.md" → "learning-sql-basics".
 */
export function assignNoteSlugs(paths: string[]): Map<string, string> {
  const fileName = (path: string) => path.split("/").pop()!.replace(/\.md$/, "");
  const base = (path: string) => slugify(path.split("/")[0] + "-" + fileName(path));
  const sorted = [...paths].sort();
  const result = new Map<string, string>();
  const used = new Set<string>();
  const claimed = new Set<string>();

  for (const path of sorted) {
    let slug = base(path);
    if (claimed.has(slug)) {
      const folders = publishedRest(path).slice(0, -1);
      slug = slugify([path.split("/")[0], ...folders, fileName(path)].join("-"));
    }
    claimed.add(base(path));
    // Last resort for exotic clashes: number it.
    let unique = slug;
    for (let n = 2; used.has(unique); n++) unique = `${slug}-${n}`;
    used.add(unique);
    result.set(path, unique);
  }
  return result;
}

/** GitHub contents URL with every path segment encoded ("#", "?", "%" and spaces are safe). */
function contentsUrl(path: string): string {
  return `https://api.github.com/repos/${NOTES_REPO}/contents/${path.split("/").map(encodeURIComponent).join("/")}`;
}

function extractExcerpt(content: string, maxLength = 200): string {
  return content
    .replace(/^#{1,6}\s+.+$/gm, "")       // strip headings
    .replace(/!\[.*?\]\(.*?\)/g, "")        // strip images
    .replace(/\[(.+?)\]\(.*?\)/g, "$1")     // links → text only
    .replace(/[`*_~>|]/g, "")              // strip inline formatting chars
    .replace(/\n+/g, " ")                   // collapse newlines to spaces
    .trim()
    .slice(0, maxLength);
}

/** Log why GitHub refused a call: status, rate-limit headers and GitHub's message (never the token). */
async function describeGitHubFailure(what: string, res: Response): Promise<string> {
  let message = "";
  try {
    message = (await res.clone().json())?.message ?? "";
  } catch {
    /* not JSON */
  }
  const remaining = res.headers.get("x-ratelimit-remaining");
  const reset = res.headers.get("x-ratelimit-reset");
  const resetAt = reset ? new Date(Number(reset) * 1000).toISOString() : "";
  return `[GitHub] ${what} failed: HTTP ${res.status}${message ? ` (${message})` : ""}${remaining !== null ? `, rate limit remaining ${remaining}${resetAt ? ` until ${resetAt}` : ""}` : ""}`;
}

/** One GraphQL query that reads many files at once: f0..fN aliases on HEAD:<path>. */
export function blobQuery(paths: string[]): string {
  const fields = paths.map((p, i) => `f${i}: object(expression: ${JSON.stringify(`HEAD:${p}`)}) { ... on Blob { text } }`).join("\n    ");
  const [owner, name] = NOTES_REPO.split("/");
  return `query { repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) {\n    ${fields}\n  } }`;
}

/** Pull f0..fN back out of a GraphQL reply, in the same order as the paths. */
export function blobTexts(data: unknown, count: number): (string | null)[] {
  const repo = (data as { data?: { repository?: Record<string, { text?: string | null } | null> } })?.data?.repository ?? {};
  return Array.from({ length: count }, (_, i) => repo[`f${i}`]?.text ?? null);
}

const GRAPHQL_BATCH = 50;

/**
 * File bodies for many paths in a handful of requests. GraphQL reads 50 files per call;
 * anything it can't return falls back to the REST contents API, a few at a time.
 */
async function fetchNoteBodies(paths: string[]): Promise<Map<string, string>> {
  const bodies = new Map<string, string>();
  for (let i = 0; i < paths.length; i += GRAPHQL_BATCH) {
    const batch = paths.slice(i, i + GRAPHQL_BATCH);
    try {
      const res = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: { ...getHeaders(false), "Content-Type": "application/json" },
        body: JSON.stringify({ query: blobQuery(batch) }),
        cache: "no-store",
      });
      if (!res.ok) {
        console.warn(await describeGitHubFailure("GraphQL note bodies", res));
      } else {
        blobTexts(await res.json(), batch.length).forEach((text, j) => {
          if (text !== null) bodies.set(batch[j], text);
        });
      }
    } catch (error) {
      console.warn("[GitHub] GraphQL note bodies failed:", error);
    }
  }

  const missing = paths.filter((p) => !bodies.has(p));
  for (let i = 0; i < missing.length; i += 8) {
    await Promise.all(
      missing.slice(i, i + 8).map(async (path) => {
        try {
          const res = await fetch(contentsUrl(path), { headers: getHeaders(true), cache: "no-store" });
          if (res.ok) bodies.set(path, await res.text());
          else console.warn(await describeGitHubFailure(`note ${path}`, res));
        } catch {
          /* leave it out; the note still lists with its file name */
        }
      }),
    );
  }
  return bodies;
}

/**
 * Builds the notes index from GitHub: one tree call plus a few GraphQL calls for the
 * bodies. Throws on failure so a bad result is never cached.
 */
export async function buildNotesList(): Promise<NoteMeta[]> {
  const treeRes = await fetch(`https://api.github.com/repos/${NOTES_REPO}/git/trees/HEAD?recursive=1`, {
    headers: getHeaders(false),
    cache: "no-store",
  });
  if (!treeRes.ok) {
    throw new Error(await describeGitHubFailure("notes tree", treeRes));
  }
  const treeData = await treeRes.json();
  if (treeData.truncated) console.warn("[GitHub] Repo tree was truncated: vault exceeds 100,000 items.");

  interface TreeItem { path: string; type: string; }
  const mdFiles = (treeData.tree as TreeItem[]).filter((item) => item.type === "blob" && isPublishedNotePath(item.path));
  const slugs = assignNoteSlugs(mdFiles.map((item) => item.path));
  const categoryOf = canonicalCategories(mdFiles.map((item) => noteCategory(item.path)));
  const bodies = await fetchNoteBodies(mdFiles.map((item) => item.path));

  const notes: NoteMeta[] = [];
  for (const item of mdFiles) {
    const fileName = (item.path.split("/").pop() ?? "").replace(/\.md$/, "");
    const slug = slugs.get(item.path)!;
    const category = categoryOf(noteCategory(item.path));
    const raw = bodies.get(item.path);
    if (raw === undefined) {
      notes.push({ slug, title: fileName, category, date: "", excerpt: "", path: item.path });
      continue;
    }
    const { data, content } = matter(raw);
    if (data["excalidraw-plugin"]) continue; // drawing data, not a readable note
    notes.push({
      slug,
      title: data.title || fileName,
      category,
      date: data.date ? new Date(data.date).toISOString().split("T")[0] : "",
      excerpt: extractExcerpt(content),
      path: item.path,
      tags: Array.isArray(data.tags) ? data.tags : undefined,
    });
  }

  // Dated notes newest first, undated notes alphabetically at the end.
  return notes.sort((a, b) => {
    if (!a.date && !b.date) return a.title.localeCompare(b.title);
    if (!a.date) return 1;
    if (!b.date) return -1;
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });
}

// One shared copy of the index for every page and server, refreshed hourly. Before this,
// each note page rebuilt it with ~265 GitHub calls, which ran into GitHub's rate limit.
const cachedNotesList = unstable_cache(buildNotesList, ["notes-list-v2"], { revalidate: 3600, tags: ["notes"] });

// Last good index in this server's memory, used if GitHub refuses a refresh.
let _lastGoodNotes: NoteMeta[] | null = null;

export async function getNotesList(): Promise<NoteMeta[]> {
  try {
    const notes = await cachedNotesList();
    _lastGoodNotes = notes;
    return notes;
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    return _lastGoodNotes ?? [];
  }
}

export async function getNoteContent(slug: string): Promise<string | null> {
  try {
    const notes = await getNotesList();
    const note = notes.find((n) => n.slug === slug);
    if (!note) return null;

    const headers = getHeaders(true);

    const res = await fetch(
      contentsUrl(note.path),
      { headers, next: { revalidate: 3600 } },
    );
    if (!res.ok) {
      console.warn(`[GitHub] Failed to fetch note "${slug}" (HTTP ${res.status})`);
      return null;
    }

    return await res.text();
  } catch (error) {
    console.error("Error fetching note content:", error);
    return null;
  }
}
