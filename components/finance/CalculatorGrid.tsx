/** Two-column calculator layout: inputs on the left, results on the right. */
export function CalculatorGrid({
  inputs,
  results,
  announce,
}: {
  inputs: React.ReactNode;
  results: React.ReactNode;
  /** Short headline read out by screen readers when the result changes. */
  announce?: string;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] items-start">
      <div className="lg:sticky lg:top-24">{inputs}</div>
      <div className="space-y-6 min-w-0">
        {/* Announce only the headline, not the whole chart and table, on each change. */}
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {announce ?? "Fix the highlighted inputs to see results."}
        </p>
        {results}
      </div>
    </div>
  );
}

export function ResetButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-6 w-full rounded-xl border border-zinc-200 dark:border-zinc-800 py-2 text-xs font-mono uppercase tracking-widest text-zinc-600 dark:text-zinc-400 hover:border-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
    >
      Reset to defaults
    </button>
  );
}
