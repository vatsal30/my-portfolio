/**
 * Small remark plugins for the Obsidian syntax the notes use, so no extra dependency is
 * needed: ==highlight== becomes <mark>, and callouts ("> [!type]- Title") become a box,
 * collapsed into <details> when the callout is marked with "-".
 */
import type { Root, RootContent, Parent, Text, Blockquote, Paragraph, PhrasingContent } from "mdast";

type AnyNode = Root | RootContent;

function walk(node: AnyNode, visit: (node: AnyNode, parent: Parent | null) => void, parent: Parent | null = null) {
  visit(node, parent);
  if ("children" in node) for (const child of [...(node as Parent).children]) walk(child as AnyNode, visit, node as Parent);
}

/** ==text== → <mark>text</mark> (only inside plain text, never in code). */
export function remarkHighlight() {
  return (tree: Root) => {
    walk(tree, (node) => {
      if (!("children" in node)) return;
      const parent = node as Parent;
      const out: RootContent[] = [];
      let changed = false;
      for (const child of parent.children) {
        if (child.type !== "text" || !child.value.includes("==")) {
          out.push(child);
          continue;
        }
        const parts = (child as Text).value.split(/==([^=\n]+)==/);
        if (parts.length === 1) {
          out.push(child);
          continue;
        }
        changed = true;
        parts.forEach((part, i) => {
          if (!part) return;
          if (i % 2 === 0) out.push({ type: "text", value: part });
          else
            out.push({
              type: "emphasis",
              data: { hName: "mark" },
              children: [{ type: "text", value: part }],
            } as RootContent);
        });
      }
      if (changed) parent.children = out as Parent["children"];
    });
  };
}

const CALLOUT = /^\[!([A-Za-z]+)\]([+-]?)[ \t]*(.*)$/;

/** "> [!note] Title" → <aside class="callout callout-note">, "- " suffix → collapsed <details>. */
export function remarkCallouts() {
  return (tree: Root) => {
    walk(tree, (node) => {
      if (node.type !== "blockquote") return;
      const quote = node as Blockquote;
      const first = quote.children[0];
      if (!first || first.type !== "paragraph") return;
      const lead = (first as Paragraph).children[0];
      if (!lead || lead.type !== "text") return;
      const [firstLine, ...restLines] = lead.value.split("\n");
      const m = CALLOUT.exec(firstLine.trim());
      if (!m) return;

      const kind = m[1].toLowerCase();
      const collapsed = m[2] === "-";
      const titleText = m[3].trim() || kind.charAt(0).toUpperCase() + kind.slice(1);

      // What's left of the first paragraph after the "[!type] Title" line.
      const remaining: PhrasingContent[] = [];
      if (restLines.length) remaining.push({ type: "text", value: restLines.join("\n") });
      remaining.push(...(first as Paragraph).children.slice(1));
      const body = [
        ...(remaining.length ? [{ type: "paragraph", children: remaining } as Paragraph] : []),
        ...quote.children.slice(1),
      ];

      const title = {
        type: "paragraph",
        data: { hName: collapsed ? "summary" : "p", hProperties: { className: ["callout-title"] } },
        children: [{ type: "text", value: titleText }],
      } as Paragraph;

      quote.data = {
        hName: collapsed ? "details" : "aside",
        hProperties: { className: ["callout", `callout-${kind}`] },
      };
      quote.children = [title, ...body] as Blockquote["children"];
    });
  };
}
