"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTheme } from "next-themes";

/**
 * Renders a ```mermaid block as a diagram in the browser. The mermaid library is only
 * downloaded on notes that have a diagram. If a diagram can't be drawn, the source shows.
 */
export function Mermaid({ chart }: { chart: string }) {
  const id = useId().replace(/:/g, "");
  const ref = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const readerTheme = ref.current?.closest("[data-reader-theme]")?.getAttribute("data-reader-theme");
    const dark = readerTheme === "terminal" || resolvedTheme === "dark";
    import("mermaid")
      .then(async ({ default: mermaid }) => {
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: dark ? "dark" : "neutral",
          fontFamily: readerTheme === "terminal" ? "ui-monospace, SFMono-Regular, Menlo, monospace" : "inherit",
        });
        const { svg } = await mermaid.render(`mmd-${id}-${dark ? "d" : "l"}`, chart);
        if (!cancelled) setSvg(svg);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [chart, id, resolvedTheme]);

  if (failed) {
    return (
      <pre className="mermaid-fallback">
        <code>{chart}</code>
      </pre>
    );
  }

  return (
    <div ref={ref} className="mermaid-diagram" role="img" aria-label="Diagram">
      {svg ? <div dangerouslySetInnerHTML={{ __html: svg }} /> : <div className="mermaid-loading">Drawing diagram…</div>}
    </div>
  );
}
