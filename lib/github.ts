// GitHub API helper
import matter from "gray-matter";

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

// In-memory cache so one build or warm server doesn't refetch the vault for every page.
// It expires with the same hourly window as the fetch cache, so new notes still appear.
const NOTES_CACHE_MS = 60 * 60 * 1000;
let _notesListCache: { at: number; notes: NoteMeta[] } | null = null;

export async function getNotesList(): Promise<NoteMeta[]> {
  if (_notesListCache && Date.now() - _notesListCache.at < NOTES_CACHE_MS) return _notesListCache.notes;

  try {
    const headers = getHeaders(false);
    const rawHeaders = getHeaders(true);

    // 1. Fetch the full repo tree in one API call
    const treeRes = await fetch(
      `https://api.github.com/repos/${NOTES_REPO}/git/trees/HEAD?recursive=1`,
      { headers, next: { revalidate: 3600 } },
    );

    if (!treeRes.ok) {
      if (treeRes.status === 404) {
        console.warn(`[GitHub] Repository ${NOTES_REPO} not found or requires GITHUB_TOKEN.`);
      }
      throw new Error(`Failed to fetch repo tree: ${treeRes.status}`);
    }

    const treeData = await treeRes.json();

    if (treeData.truncated) {
      console.warn("[GitHub] Repo tree was truncated — vault exceeds 100,000 items.");
    }

    interface TreeItem { path: string; type: string; }

    const mdFiles = (treeData.tree as TreeItem[]).filter(
      (item) => item.type === "blob" && isPublishedNotePath(item.path),
    );

    const slugs = assignNoteSlugs(mdFiles.map((item) => item.path));
    const categoryOf = canonicalCategories(mdFiles.map((item) => noteCategory(item.path)));

    // 2. Fetch all file contents in parallel to extract real frontmatter metadata
    const notes = await Promise.all(
      mdFiles.map(async (item): Promise<NoteMeta | null> => {
        const parts = item.path.split("/");
        const category = categoryOf(noteCategory(item.path));
        const fileName = parts[parts.length - 1].replace(/\.md$/, "");
        const slug = slugs.get(item.path)!;

        try {
          const contentRes = await fetch(
            contentsUrl(item.path),
            { headers: rawHeaders, next: { revalidate: 3600 } },
          );
          if (!contentRes.ok) throw new Error(`HTTP ${contentRes.status}`);

          const raw = await contentRes.text();
          const { data, content } = matter(raw);
          if (data["excalidraw-plugin"]) return null;

          return {
            slug,
            title: data.title || fileName,
            category,
            date: data.date ? new Date(data.date).toISOString().split("T")[0] : "",
            excerpt: extractExcerpt(content),
            path: item.path,
            tags: Array.isArray(data.tags) ? data.tags : undefined,
          };
        } catch {
          // Fall back to filename-derived metadata if fetch fails
          return { slug, title: fileName, category, date: "", excerpt: "", path: item.path };
        }
      }),
    );

    const published = notes.filter((n): n is NoteMeta => n !== null);

    // Sort: dated notes descending, undated notes alphabetically at the end
    const sorted = published.sort((a, b) => {
      if (!a.date && !b.date) return a.title.localeCompare(b.title);
      if (!a.date) return 1;
      if (!b.date) return -1;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

    _notesListCache = { at: Date.now(), notes: sorted };
    return sorted;
  } catch (error) {
    console.error("Error fetching notes:", error);
    return [];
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
