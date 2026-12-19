import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import LLMWrapper from "@/components/LLMWrapper";
import { calculatorHref, calculators, FINANCE_BASE_PATH, getCalculator, type CalculatorSlug } from "@/lib/finance/catalog";
import { cn } from "@/lib/utils";

interface CalculatorLayoutProps {
  slug: CalculatorSlug;
  /** Plain-language notes on the formula and assumptions. */
  assumptions: React.ReactNode;
  /** Markdown shown in LLM-friendly mode. */
  llmContent: string;
  children: React.ReactNode;
}

export function CalculatorLayout({ slug, assumptions, llmContent, children }: CalculatorLayoutProps) {
  const meta = getCalculator(slug);
  return (
    <LLMWrapper llmContent={llmContent}>
      <div className="container mx-auto px-4 max-w-6xl pt-28 pb-16 space-y-10">
        <header className="space-y-5">
          <Link
            href={FINANCE_BASE_PATH}
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-zinc-600 dark:text-zinc-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
          >
            <ArrowLeft size={14} aria-hidden="true" /> Finance calculators
          </Link>
          <div className="space-y-3">
            <h1 className="text-4xl md:text-5xl font-black tracking-[-0.035em] leading-[0.95] text-balance">{meta.title}</h1>
            <p className="text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl text-pretty">{meta.description}</p>
          </div>
          <nav aria-label="Finance calculators" className="-mx-4 px-4 overflow-x-auto">
            <ul className="flex gap-2 w-max">
              {calculators.map((c) => {
                const active = c.slug === slug;
                return (
                  <li key={c.slug}>
                    <Link
                      href={calculatorHref(c.slug)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "block whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                        active
                          ? "border-purple-500 bg-purple-600 text-white dark:bg-purple-500"
                          : "border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-purple-400 hover:text-purple-700 dark:hover:text-purple-300",
                      )}
                    >
                      {c.short}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </header>

        {children}

        <Disclaimer>{assumptions}</Disclaimer>
      </div>
    </LLMWrapper>
  );
}

export function Disclaimer({ children }: { children?: React.ReactNode }) {
  return (
    <aside className="rounded-2xl border border-amber-300/60 dark:border-amber-500/30 bg-amber-50/60 dark:bg-amber-500/5 p-5 md:p-6 text-sm text-zinc-700 dark:text-zinc-300 space-y-3">
      <h2 className="text-xs font-bold uppercase tracking-widest text-amber-800 dark:text-amber-300">Assumptions &amp; disclaimer</h2>
      {children && <div className="space-y-2 leading-relaxed">{children}</div>}
      <p className="leading-relaxed">
        Educational only, not financial advice. Returns are not guaranteed, and these results ignore taxes, exit loads and fees.
        Everything runs in your browser: nothing you type is stored or sent anywhere.
      </p>
    </aside>
  );
}
