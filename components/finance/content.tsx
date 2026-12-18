import type { CalculatorSlug } from "@/lib/finance/catalog";

interface CalculatorContent {
  /** Plain-language formula and assumptions, shown in the disclaimer box. */
  assumptions: React.ReactNode;
  /** Same notes as markdown, for the LLM view. */
  formulaMd: string;
}

const code = "font-mono text-[0.85em] rounded bg-amber-100/70 dark:bg-amber-500/10 px-1 py-0.5";

export const calculatorContent: Record<CalculatorSlug, CalculatorContent> = {
  budget: {
    assumptions: (
      <p>
        Each bucket is shown as a share of monthly take-home income. The 50/30/20 rule says needs should be at most 50%, wants at
        most 30%, and savings at least 20%. It&apos;s a starting point, not a law: high rent cities often push needs above 50%.
      </p>
    ),
    formulaMd: "share = bucket ÷ income × 100. Pass if needs ≤ 50%, wants ≤ 30%, savings ≥ 20%.",
  },
  sip: {
    assumptions: (
      <>
        <p>
          Monthly compounding at <span className={code}>i = annual return ÷ 12</span>, with each instalment invested at the start
          of the month (the convention most Indian SIP calculators use):{" "}
          <span className={code}>FV = P × ((1 + i)ⁿ − 1) ÷ i × (1 + i)</span>.
        </p>
        <p>
          With a step-up, the instalment rises once a year by the step-up %. Today&apos;s money divides each value by{" "}
          <span className={code}>(1 + inflation)^years</span>. Check: ₹10,000 a month at 12% for 10 years ≈ ₹23.23 lakh.
        </p>
      </>
    ),
    formulaMd:
      "Monthly rate i = r/12, n = months, SIP at the start of each month: FV = P × ((1+i)^n − 1)/i × (1+i). Step-up raises P once a year. Today's money = FV ÷ (1+inflation)^years. ₹10,000/month at 12% for 10 years ≈ ₹23.23 lakh.",
  },
  "goal-sip": {
    assumptions: (
      <p>
        The goal is first inflated: <span className={code}>target × (1 + inflation)^years</span>. The SIP is then solved with
        the PMT formula for start-of-month instalments: <span className={code}>P = FV × i ÷ (((1 + i)ⁿ − 1) × (1 + i))</span>,
        where <span className={code}>i = annual return ÷ 12</span>. At 0% return the SIP is simply the target ÷ months.
      </p>
    ),
    formulaMd:
      "Future target = today's cost × (1+inflation)^years. Required SIP P = FV × i / (((1+i)^n − 1) × (1+i)), i = r/12, n = months (start-of-month instalments).",
  },
  swp: {
    assumptions: (
      <p>
        Each month the withdrawal comes out first, then the remaining balance earns{" "}
        <span className={code}>annual return ÷ 12</span>. The monthly withdrawal rises by the inflation rate once a year, so it
        keeps the same buying power. The last partial month counts as a fraction. The table stops at 100 years.
      </p>
    ),
    formulaMd:
      "Each month: balance = (balance − withdrawal) × (1 + r/12). Withdrawal rises by inflation once a year. Runs until the balance hits zero or 100 years.",
  },
  "fi-number": {
    assumptions: (
      <p>
        Annual expenses at retirement = <span className={code}>monthly expenses × 12 × (1 + inflation)^years</span>. The FI
        number is that amount times the multiple: 25× matches a 4% first-year withdrawal rate, and 33× matches about 3%, which
        many Indian planners prefer for longer retirements and higher inflation.
      </p>
    ),
    formulaMd:
      "Annual expenses at retirement = monthly × 12 × (1+inflation)^years. FI number = multiple × that (25× ≈ 4% withdrawal rate, 33× ≈ 3%). Today's money = monthly × 12 × multiple.",
  },
  "corpus-by-age": {
    assumptions: (
      <p>
        Your current corpus and a monthly investment (raised yearly by the step-up %) compound monthly at{" "}
        <span className={code}>annual return ÷ 12</span>, invested at the start of each month. Milestones show every fifth
        birthday and the final age. Today&apos;s money divides by <span className={code}>(1 + inflation)^years</span>.
      </p>
    ),
    formulaMd:
      "Each month: corpus = (corpus + SIP) × (1 + r/12). SIP rises by the step-up % each year. Milestones at every age divisible by 5 and at the final age. Today's money = corpus ÷ (1+inflation)^years.",
  },
};
