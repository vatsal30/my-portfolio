import { cn } from "@/lib/utils";

interface StatProps {
  label: string;
  value: string;
  /** Secondary line, e.g. the value in today's money. */
  sub?: string;
  emphasis?: boolean;
  tone?: "default" | "good" | "bad";
}

export function Stat({ label, value, sub, emphasis, tone = "default" }: StatProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-4 md:p-5",
        emphasis
          ? "border-purple-300/70 dark:border-purple-500/40 bg-purple-50/70 dark:bg-purple-500/10"
          : "border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50",
      )}
    >
      <p className="text-[11px] font-mono uppercase tracking-widest text-zinc-600 dark:text-zinc-400">{label}</p>
      <p
        className={cn(
          "mt-1.5 font-bold tracking-tight tabular-nums break-words",
          emphasis ? "text-2xl md:text-3xl" : "text-xl md:text-2xl",
          tone === "good" && "text-emerald-700 dark:text-emerald-400",
          tone === "bad" && "text-red-700 dark:text-red-400",
          tone === "default" && (emphasis ? "text-purple-700 dark:text-purple-300" : "text-zinc-900 dark:text-zinc-100"),
        )}
      >
        {value}
      </p>
      {sub && <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{sub}</p>}
    </div>
  );
}
