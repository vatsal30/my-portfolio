import { cn } from "@/lib/utils";

/**
 * Display-size section heading with a hairline rule running to an optional action.
 * The rule is the site's structural device: it ties each section's title to what you can do there.
 */
export function SectionHeading({
  id,
  title,
  action,
  className,
}: {
  id?: string;
  title: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-10 md:mb-12 flex items-end gap-4 md:gap-6", className)}>
      <h2
        id={id}
        className="text-4xl md:text-6xl font-black tracking-[-0.035em] leading-[0.95] text-zinc-900 dark:text-white text-balance"
      >
        {title}
      </h2>
      <span aria-hidden="true" className="mb-2 md:mb-3 h-px flex-1 min-w-6 bg-zinc-300 dark:bg-zinc-800" />
      {action && <div className="mb-0.5 md:mb-1.5 shrink-0">{action}</div>}
    </div>
  );
}
