import { cn } from "@/lib/utils";

/**
 * Shared "liner notes" typography for every page under the hero: small tracked
 * labels, plain semibold titles and hairline rules. Quiet on purpose, so the
 * hero stays the one loud thing on the site.
 */

export function PageHeader({ eyebrow, title, intro, className }: { eyebrow: string; title: string; intro?: React.ReactNode; className?: string }) {
  return (
    <header className={cn("border-b border-zinc-200 dark:border-zinc-800 pb-8", className)}>
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-purple-700 dark:text-purple-300">{eyebrow}</p>
      <h1 className="mt-3 text-4xl md:text-5xl font-semibold tracking-[-0.03em] text-zinc-900 dark:text-zinc-50">{title}</h1>
      {intro && <p className="mt-4 max-w-2xl text-base md:text-lg leading-relaxed text-zinc-600 dark:text-zinc-400 text-pretty">{intro}</p>}
    </header>
  );
}

export function SectionHeader({
  index,
  label,
  title,
  action,
  id,
  className,
}: {
  index: string;
  label: string;
  title?: string;
  action?: React.ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <div className={cn("mb-8", className)}>
      <div className="flex items-baseline gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-2 text-xs font-semibold uppercase tracking-[0.2em]">
        <span className="font-mono text-purple-700 dark:text-purple-300">{index}</span>
        <span className="text-zinc-500 dark:text-zinc-400">{label}</span>
        {action && <span className="ml-auto normal-case tracking-normal font-medium">{action}</span>}
      </div>
      {title && (
        <h2 id={id} className="mt-5 text-2xl md:text-3xl font-semibold tracking-[-0.02em] text-zinc-900 dark:text-zinc-50 text-balance">
          {title}
        </h2>
      )}
    </div>
  );
}
