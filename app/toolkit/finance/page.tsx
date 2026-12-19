import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Calculator, CalendarClock, Car, Flag, Home, Landmark, LifeBuoy, Percent, PiggyBank, TrendingUp, Wallet } from "lucide-react";
import LLMWrapper from "@/components/LLMWrapper";
import { Disclaimer } from "@/components/finance/CalculatorLayout";
import { calculatorHref, calculators, type CalculatorSlug } from "@/lib/finance/catalog";

export const metadata: Metadata = {
  title: "Personal finance calculators (India, ₹)",
  description:
    "SIP, goal SIP, SWP, FI number, 50/30/20 budget, corpus-by-age, emergency fund, loan EMI and rent-vs-buy calculators with Indian number formatting and inflation-adjusted results. Runs in your browser, stores nothing.",
  alternates: { canonical: "/toolkit/finance" },
};

const icons: Record<CalculatorSlug, React.ComponentType<{ size?: number; "aria-hidden"?: boolean }>> = {
  budget: Wallet,
  sip: TrendingUp,
  "goal-sip": Flag,
  "corpus-by-age": CalendarClock,
  "fi-number": PiggyBank,
  swp: Calculator,
  "emergency-fund": LifeBuoy,
  emi: Landmark,
  "rent-vs-buy": Home,
  car: Car,
  xirr: Percent,
};

const llmContent = `# Personal finance calculators (India, ₹)

Client-side calculators with Indian number formatting (1,00,000) and inflation-adjusted results. Pure, unit-tested TypeScript functions in \`lib/finance/\`; no data stored, no external APIs.

${calculators.map((c) => `- **[${c.title}](${calculatorHref(c.slug)})**: ${c.question} ${c.description}`).join("\n")}

Educational only, not financial advice.`;

export default function FinanceIndexPage() {
  return (
    <LLMWrapper llmContent={llmContent}>
      <div className="container mx-auto px-4 max-w-5xl pt-28 pb-16 space-y-10">
        <header className="space-y-4 max-w-3xl">
          <Link
            href="/toolkit"
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-zinc-600 dark:text-zinc-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
          >
            <ArrowLeft size={14} aria-hidden="true" /> Toolkit
          </Link>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">Finance calculators</h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400 text-pretty">
            The spreadsheets I use for my own planning, rebuilt as small, honest calculators: Indian rupees and lakh/crore
            formatting, every assumption editable, and today&apos;s money shown next to the big future numbers.
          </p>
        </header>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {calculators.map((c, idx) => {
            const Icon = icons[c.slug];
            return (
              <li key={c.slug}>
                <Link
                  href={calculatorHref(c.slug)}
                  className="group flex h-full flex-col rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white/60 dark:bg-zinc-900/40 p-6 transition-all hover:-translate-y-0.5 hover:border-purple-400/70 hover:shadow-lg hover:shadow-purple-500/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-100 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300">
                      <Icon size={20} aria-hidden />
                    </span>
                    <span className="font-mono text-xs text-zinc-400 dark:text-zinc-600">{String(idx + 1).padStart(2, "0")}</span>
                  </div>
                  <h2 className="mt-5 text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100">{c.title}</h2>
                  <p className="mt-1 text-sm font-medium text-purple-700 dark:text-purple-300">{c.question}</p>
                  <p className="mt-3 flex-1 text-sm text-zinc-600 dark:text-zinc-400">{c.description}</p>
                  <span className="mt-5 inline-flex items-center gap-1 text-xs font-mono uppercase tracking-widest text-zinc-700 dark:text-zinc-300 group-hover:text-purple-700 dark:group-hover:text-purple-300">
                    Open <ArrowUpRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <Disclaimer>
          <p>
            Returns compound monthly, investments go in at the start of each month, and inflation applies once a year. Every
            rate is an input you can change; nothing is hard-coded into the formulas.
          </p>
        </Disclaimer>
      </div>
    </LLMWrapper>
  );
}
