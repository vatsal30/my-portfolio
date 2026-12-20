import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import type { Element, ElementContent } from "hast";
import "highlight.js/styles/github-dark.css";
import { CodeBlockWithCopy } from "./CodeBlockWithCopy";
import { Mermaid } from "./notes/Mermaid";
import { remarkCallouts, remarkHighlight } from "@/lib/remarkObsidian";
import { headingId } from "@/lib/noteBody";

interface MarkdownRendererProps {
    content: string;
}

function textOf(node: ElementContent | Element): string {
    if (node.type === "text") return node.value;
    if ("children" in node) return node.children.map((c) => textOf(c as ElementContent)).join("");
    return "";
}

/**
 * Renders a note. Colours and fonts come from the reading theme in styles/markdown.css,
 * so this file only decides structure: code blocks, diagrams, links and tables.
 */
export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
    // Same ids, in the same order, as tableOfContents() in lib/noteBody.ts.
    const seen = new Map<string, number>();
    const idFor = (node: Element | undefined) => {
        const base = headingId(node ? textOf(node) : "");
        const n = (seen.get(base) ?? 0) + 1;
        seen.set(base, n);
        return n > 1 ? `${base}-${n}` : base;
    };
    const components: Components = {
        h2: ({ node, ...props }) => <h2 id={idFor(node)} {...props} />,
        h3: ({ node, ...props }) => <h3 id={idFor(node)} {...props} />,
        pre: ({ node, children, ...props }) => {
            const code = node?.children.find((c): c is Element => c.type === "element" && c.tagName === "code");
            const classes = (code?.properties?.className as string[] | undefined) ?? [];
            if (code && classes.includes("language-mermaid")) {
                return <Mermaid chart={textOf(code).trim()} />;
            }
            const lang = classes.find((c) => c.startsWith("language-"))?.slice("language-".length);
            return (
                <CodeBlockWithCopy {...props} data-lang={lang}>
                    {children}
                </CodeBlockWithCopy>
            );
        },
        // eslint-disable-next-line @typescript-eslint/no-unused-vars -- pull `node` out so it is not spread onto the DOM
        a: ({ href = "", children, node: _node, ...rest }) => {
            if (href.startsWith("/") || href.startsWith("#")) {
                return (
                    <Link href={href} {...rest}>
                        {children}
                    </Link>
                );
            }
            return (
                <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
                    {children}
                    <span aria-hidden="true" className="ext-arrow">↗</span>
                    <span className="sr-only"> (opens in a new tab)</span>
                </a>
            );
        },
        table: ({ ...props }) => (
            <div className="table-wrap">
                <table {...props} />
            </div>
        ),
    };

    return (
        <div className="markdown-body">
            <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkHighlight, remarkCallouts]}
                rehypePlugins={[[rehypeHighlight, { plainText: ["mermaid"], detect: false }]]}
                components={components}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
}
