import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";

import { getNoteContent, getNotesList } from "@/lib/github";
import matter from "gray-matter";
import LLMWrapper from "@/components/LLMWrapper";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import { MarkdownErrorBoundary } from "@/components/MarkdownErrorBoundary";
import "@/styles/markdown.css";
import { pageMetadata } from "@/lib/seo";
import { resolveWikiLinks, splitTitle } from "@/lib/noteBody";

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
  const contentBody = resolveWikiLinks(body, await getNotesList());

  return (
    <LLMWrapper llmContent={`# ${noteTitle}\n\n${contentBody}`}>
      <article className="container mx-auto px-4 max-w-3xl pt-24 pb-32">
        <Link
          href="/notes"
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-purple-600 dark:hover:text-purple-500 mb-8 transition-colors group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Back to Notes
        </Link>

        <h1 className="text-4xl font-extrabold tracking-tight mb-8 text-zinc-900 dark:text-zinc-50">
          {noteTitle}
        </h1>

        <div className="prose prose-zinc dark:prose-invert max-w-none">
          <MarkdownErrorBoundary>
            <MarkdownRenderer content={contentBody} />
          </MarkdownErrorBoundary>
        </div>
      </article>
    </LLMWrapper>
  );
}
