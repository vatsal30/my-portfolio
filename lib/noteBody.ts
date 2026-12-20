/**
 * Turns a vault note into what the page renders: picks the title, drops a leading
 * "# Title" heading that would repeat it, and rewrites Obsidian [[wikilinks]].
 */

export interface NoteRef {
  slug: string;
  title: string;
  path: string;
}

const norm = (s: string) => s.trim().toLowerCase();
const fileName = (path: string) => (path.split("/").pop() ?? "").replace(/\.md$/i, "");

/**
 * Page title: frontmatter title, else the first "# " heading, else the slug.
 * The leading heading is removed from the body whenever it repeats the title.
 */
export function splitTitle(content: string, frontmatterTitle: string | undefined, slug: string): { title: string; body: string } {
  const lines = content.split("\n");
  const first = lines.findIndex((l) => l.trim() !== "");
  const heading = first >= 0 ? /^#\s+(.+?)\s*#*\s*$/.exec(lines[first]) : null;
  const title = (frontmatterTitle && String(frontmatterTitle).trim()) || heading?.[1] || slug.replace(/-/g, " ");
  if (heading && norm(heading[1]) === norm(title)) {
    lines.splice(first, 1);
    return { title, body: lines.join("\n").replace(/^\n+/, "") };
  }
  return { title, body: content };
}

/**
 * [[Target]], [[Target|Alias]] and [[Target#Heading]] become markdown links when Target
 * names a published note (by file name or title), and plain text otherwise, so links to
 * private notes never leak a URL. Embeds (![[...]]) and anything inside code are left alone.
 */
export function resolveWikiLinks(body: string, notes: NoteRef[]): string {
  const bySlug = new Map<string, string>();
  for (const n of notes) {
    bySlug.set(norm(fileName(n.path)), n.slug);
    if (!bySlug.has(norm(n.title))) bySlug.set(norm(n.title), n.slug);
  }

  const rewrite = (text: string) =>
    // "\|" is how Obsidian writes the alias pipe inside a table cell.
    text.replace(/(!?)\[\[([^\]|#\\]*)(#[^\]|\\]*)?(?:\\?\|([^\]]+))?\]\]/g, (whole, bang: string, target: string, heading: string | undefined, alias?: string) => {
      if (bang) return whole;
      const name = target.trim().split("/").pop() ?? "";
      const label = (alias ?? (name || (heading ?? "").replace(/^#+\s*/, ""))).trim();
      if (!name) return label; // link to a heading in the same note
      const slug = bySlug.get(norm(name.replace(/\.md$/i, "")));
      return slug ? `[${label.replace(/[[\]]/g, "")}](/notes/${slug})` : label;
    });

  // Leave fenced code blocks and inline code untouched.
  return body
    .split(/(^```[\s\S]*?^```[^\n]*$)/m)
    .map((chunk, i) => (i % 2 === 1 ? chunk : chunk.split(/(`[^`\n]*`)/).map((part, j) => (j % 2 === 1 ? part : rewrite(part))).join("")))
    .join("");
}

/**
 * Embeds (![[...]]) point at vault files that are not published: pasted images,
 * Excalidraw drawings, other notes. Note embeds become a link (or plain text if the
 * note is private), and anything else becomes a short marker so the text still reads.
 * Code is left alone.
 */
export function resolveEmbeds(body: string, notes: NoteRef[]): string {
  const bySlug = new Map<string, NoteRef>();
  for (const n of notes) {
    bySlug.set(norm(fileName(n.path)), n);
    if (!bySlug.has(norm(n.title))) bySlug.set(norm(n.title), n);
  }
  const rewrite = (text: string) =>
    text.replace(/!\[\[([^\]|#]+)(#[^\]|]*)?(?:\|([^\]]+))?\]\]/g, (_whole, target: string) => {
      const name = target.trim().split("/").pop() ?? target;
      if (/\.(png|jpe?g|gif|svg|webp|bmp)$/i.test(name) || /excalidraw/i.test(target)) return "*(Diagram from the original note, not shown here.)*";
      const note = bySlug.get(norm(name.replace(/\.md$/i, "")));
      return note ? `See: [${note.title}](/notes/${note.slug})` : "";
    });
  return body
    .split(/(^```[\s\S]*?^```[^\n]*$)/m)
    .map((chunk, i) => (i % 2 === 1 ? chunk : chunk.split(/(`[^`\n]*`)/).map((part, j) => (j % 2 === 1 ? part : rewrite(part))).join("")))
    .join("");
}
