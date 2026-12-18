export type CalculatorSlug = "sip" | "goal-sip" | "swp" | "fi-number" | "budget" | "corpus-by-age";

export interface CalculatorMeta {
  slug: CalculatorSlug;
  title: string;
  /** Short label for chips and the sub-navigation. */
  short: string;
  /** The question the calculator answers. */
  question: string;
  description: string;
}

export const FINANCE_BASE_PATH = "/toolkit/finance";

/** Ordered as one flow: budget → invest → goals → corpus → FI number → drawdown. */
export const calculators: CalculatorMeta[] = [
  {
    slug: "budget",
    title: "Monthly budget (50/30/20)",
    short: "Budget",
    question: "Where does my monthly income go?",
    description: "Split take-home pay into needs, wants and savings and check it against the 50/30/20 rule.",
  },
  {
    slug: "sip",
    title: "SIP calculator",
    short: "SIP",
    question: "What does a monthly SIP grow to?",
    description: "Monthly SIP with an optional yearly step-up: invested vs gains, year by year, in today's money too.",
  },
  {
    slug: "goal-sip",
    title: "Goal-based SIP",
    short: "Goal SIP",
    question: "How much SIP do I need for a goal?",
    description: "Start from a goal in today's money, inflate it, and solve for the monthly SIP that gets you there.",
  },
  {
    slug: "corpus-by-age",
    title: "Corpus by age",
    short: "Corpus by age",
    question: "How big will my corpus be at 40, 50, 60?",
    description: "Project your existing corpus plus monthly investing to each age milestone.",
  },
  {
    slug: "fi-number",
    title: "Retirement / FI number",
    short: "FI number",
    question: "How much do I need to retire?",
    description: "Your FI number at 25× and 33× annual expenses, in today's money and at retirement.",
  },
  {
    slug: "swp",
    title: "SWP / drawdown",
    short: "SWP",
    question: "How long will my corpus last?",
    description: "Monthly withdrawals that rise with inflation, drawn from a corpus that keeps earning.",
  },
];

export function calculatorHref(slug: CalculatorSlug): string {
  return `${FINANCE_BASE_PATH}/${slug}`;
}

export function getCalculator(slug: CalculatorSlug): CalculatorMeta {
  const c = calculators.find((x) => x.slug === slug);
  if (!c) throw new Error(`Unknown calculator: ${slug}`);
  return c;
}
