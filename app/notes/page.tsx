import { getNotesList, type NoteMeta } from "@/lib/github";
import LLMWrapper from "@/components/LLMWrapper";
import { NotesExplorer } from "@/components/notes/NotesExplorer";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/Liner";

export const revalidate = 3600;

export const metadata = pageMetadata({
    path: "/notes",
    title: "Notes",
    description: "Vatsal Vora's digital garden: short notes and thoughts on engineering and learning.",
});

export default async function NotesPage() {
    let notes: NoteMeta[] = [];
    try {
        notes = await getNotesList();
    } catch {
        // GitHub API unavailable — render empty state gracefully
    }

    const llmMarkdown = `
# Digital Garden Architecture

This page serves as a Digital Garden—a collection of raw markdown notes, thoughts, and technical writings synced directly from a remote GitHub repository. 

### 📡 Remote Fetching Strategy
Instead of shipping markdown files within the Next.js bundle, this page uses the \`fetch\` API with a read-only token to pull markdown from my private Obsidian vault repository on GitHub. Only the technical folders (Learning, and the content part of Interview Prep) are published; plans, trackers and personal notes stay private. Pages refresh every hour, so new notes appear without a full Vercel rebuild.

### 📝 Parsing Engine
Once fetched, the raw markdown data is parsed using \`gray-matter\` to extract the frontmatter metadata (title, date, tags). The body is then fed into \`react-markdown\` (alongside \`rehype-highlight\` and \`remark-gfm\`) to render syntax-highlighted code blocks, tables, and typography beautifully within the Tailwind CSS typography prose constraint.

*Index of current notes:*
${notes.map(note => `- [${note.title}](/notes/${note.slug}) (Published: ${note.date}): ${note.excerpt}`).join('\n')}
  `;

    return (
        <LLMWrapper llmContent={llmMarkdown}>
            <div className="container mx-auto px-4 max-w-5xl pt-28 pb-24 space-y-10">
                <PageHeader
                    eyebrow="Digital garden"
                    title="A map of what I'm learning"
                    intro="Technical notes from my Obsidian vault on backend, system design, Go, Python, SQL, AWS and AI, synced from GitHub every hour."
                />
                <NotesExplorer notes={notes} />
            </div>
        </LLMWrapper>
    );
}
