import { notFound } from "next/navigation";

import { getNoteContent, getNotesList } from "@/lib/github";
import matter from "gray-matter";
import LLMWrapper from "@/components/LLMWrapper";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import { MarkdownErrorBoundary } from "@/components/MarkdownErrorBoundary";
import "@/styles/markdown.css";
import { pageMetadata } from "@/lib/seo";
import { readingMinutes, resolveEmbeds, resolveWikiLinks, splitTitle, tableOfContents } from "@/lib/noteBody";
import { NoteReader } from "@/components/notes/NoteReader";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateStaticParams() {
  const notes = await getNotesList();
  return notes.map((note) => ({
    slug: note.slug,
  }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const notes = await getNotesList();
  const note = notes.find((n) => n.slug === slug);
  const title = note?.title ?? slug.replace(/-/g, " ");
  return pageMetadata({ path: `/notes/${slug}`, title, description: note?.excerpt || `A note by Vatsal Vora: ${title}.` });
}

export default async function NotePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const rawContent = await getNoteContent(slug);

  if (!rawContent) {
    notFound();
  }

  const { data, content } = matter(rawContent);
  const { title: noteTitle, body } = splitTitle(content, data.title, slug);
  // Obsidian [[wikilinks]] → links to published notes, plain text for anything private.
  const allNotes = await getNotesList();
  const contentBody = resolveWikiLinks(resolveEmbeds(body, allNotes), allNotes);
  const meta = allNotes.find((n) => n.slug === slug);

  return (
    <LLMWrapper llmContent={`# ${noteTitle}\n\n${contentBody}`}>
      <NoteReader title={noteTitle} category={meta?.category} date={meta?.date || undefined} tags={meta?.tags} minutes={readingMinutes(contentBody)} toc={tableOfContents(contentBody)}>
        <MarkdownErrorBoundary>
          <MarkdownRenderer content={contentBody} />
        </MarkdownErrorBoundary>
      </NoteReader>
    </LLMWrapper>
  );
}
