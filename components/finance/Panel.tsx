import { cn } from "@/lib/utils";

/** Card used for the inputs and results columns. */
export function Panel({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section
      className={cn(
        "rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 backdrop-blur-sm p-5 md:p-7 shadow-sm",
        className,
      )}
    >
      {title && <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-900 dark:text-zinc-100 mb-5">{title}</h2>}
      {children}
    </section>
  );
}

export function InvalidNotice() {
  return (
    <p className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700 p-6 text-sm text-zinc-600 dark:text-zinc-400">
      Fix the highlighted inputs to see results.
    </p>
  );
}
