import { cn } from "@/lib/utils";

/**
 * Section heading used across the home page: a small numbered eyebrow, a calm
 * semibold title and a hairline rule running to an optional action.
 */
export function SectionHeading({
  id,
  index,
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  id?: string;
  index?: string;
  eyebrow?: string;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-8 md:mb-10", className)}>
      {(index || eyebrow) && (
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
          {index && <span className="text-purple-600 dark:text-purple-400">{index}</span>}
          {index && eyebrow && <span aria-hidden="true"> / </span>}
          {eyebrow}
        </p>
      )}
      <div className="flex items-end gap-4 md:gap-6">
        <h2
          id={id}
          className="text-3xl md:text-4xl font-semibold tracking-tight leading-tight text-zinc-900 dark:text-zinc-50 text-balance"
        >
          {title}
        </h2>
        <span aria-hidden="true" className="mb-2.5 h-px flex-1 min-w-6 bg-zinc-200 dark:bg-zinc-800" />
        {action && <div className="mb-1 shrink-0">{action}</div>}
      </div>
      {description && (
        <p className="mt-4 max-w-2xl text-base md:text-lg leading-relaxed text-zinc-600 dark:text-zinc-400 text-pretty">{description}</p>
      )}
    </div>
  );
}
