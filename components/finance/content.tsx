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
  "emergency-fund": {
    assumptions: (
      <p>
        Target = <span className={code}>monthly essentials × months to cover</span>. Months to target ={" "}
        <span className={code}>ceil(gap ÷ monthly amount)</span>. Interest on the fund is ignored, so the real time may be a
        little shorter. Essentials means what you must pay even in a bad month: rent or EMIs, food, bills, insurance and school fees.
      </p>
    ),
    formulaMd:
      "target = monthly essentials × months; gap = max(0, target − current fund); months to target = ceil(gap ÷ monthly contribution). Interest on the fund is ignored.",
  },
  emi: {
    assumptions: (
      <>
        <p>
          Standard reducing-balance loan, EMI paid at the end of each month:{" "}
          <span className={code}>EMI = P × i × (1 + i)ⁿ ÷ ((1 + i)ⁿ − 1)</span>, with <span className={code}>i = rate ÷ 12</span>.
          Check: ₹10 lakh at 10% for 10 years ≈ ₹13,215 a month.
        </p>
        <p>
          An extra payment goes straight to principal every month, and the EMI stays the same, so the loan closes earlier. The rate is
          assumed fixed. Prepayment charges, processing fees and tax benefits are not included.
        </p>
      </>
    ),
    formulaMd:
      "EMI = P·i·(1+i)^n / ((1+i)^n − 1), i = r/12, paid at the end of each month. Extra monthly payment reduces principal; EMI unchanged, tenure shortens. Fixed rate; no fees or tax benefits. ₹10 lakh at 10% for 10 years ≈ ₹13,215/month.",
  },
  "rent-vs-buy": {
    assumptions: (
      <>
        <p>
          Both paths start with the same cash. The buyer spends it on the down payment and buying costs; the renter invests it. Each
          month, whoever pays less for housing (EMI + maintenance vs rent) invests the difference, so both spend the same.
        </p>
        <p>
          Investments compound monthly at <span className={code}>return ÷ 12</span>. The home grows by the price-growth % once a
          year, maintenance is a yearly % of its current value, and rent rises once a year. Buyer net worth ={" "}
          <span className={code}>home value − loan left + investments</span>. Selling costs, taxes, home loan tax benefits and
          moving costs are ignored, so treat small gaps as a tie.
        </p>
      </>
    ),
    formulaMd:
      "Same starting cash: buyer pays down payment + buying costs, renter invests it. Monthly, the cheaper side (EMI + maintenance vs rent) invests the gap. Investments compound at r/12; home value grows yearly; maintenance is a yearly % of current value; rent rises yearly. Buyer net worth = home − loan + investments. Ignores selling costs, taxes and tax benefits.",
  },
  car: {
    assumptions: (
      <>
        <p>
          The 20/4/10 rule: put at least 20% down, borrow for 4 years or less, and keep everything the car costs you each month
          (EMI plus fuel, insurance, servicing and parking) within 10% of income. It is a rule of thumb, stricter than what banks
          will lend, and usually stated on gross income; using take-home pay is more conservative.
        </p>
        <p>
          The largest loan an EMI repays is <span className={code}>EMI × ((1 + i)ⁿ − 1) ÷ (i × (1 + i)ⁿ)</span>, with{" "}
          <span className={code}>i = rate ÷ 12</span>. The most you should pay is that loan ÷ (1 − down payment %). Prices are
          on-road; resale value, tax and depreciation are not included.
        </p>
      </>
    ),
    formulaMd:
      "20/4/10 rule: ≥20% down, loan ≤4 years, EMI + running costs ≤10% of monthly income. Max EMI = 10% × income − running costs. Max loan = EMI × ((1+i)^n − 1)/(i(1+i)^n), i = r/12. Max on-road price = max loan ÷ (1 − down %).",
  },
  xirr: {
    assumptions: (
      <>
        <p>
          XIRR is the yearly rate <span className={code}>r</span> that makes{" "}
          <span className={code}>Σ amount ÷ (1 + r)^(days ÷ 365)</span> equal zero, counting days from the first cash flow. It is the
          same definition as <span className={code}>XIRR()</span> in Excel and Google Sheets, so the result matches a spreadsheet.
        </p>
        <p>
          Enter money you put in as <em>Invested</em> and money you took out as <em>Withdrawn</em>. Add today&apos;s value of what
          you still hold as a final <em>Withdrawn</em> row dated today, as if you sold it. Unlike absolute return, XIRR accounts
          for when each rupee went in, so it is the fair way to compare a SIP with a fixed deposit.
        </p>
      </>
    ),
    formulaMd:
      "XIRR: find r such that Σ amount_k / (1+r)^((date_k − date_0)/365) = 0. Invested amounts are negative, withdrawals and today's value positive. Same as spreadsheet XIRR(). Absolute return = (received − invested) ÷ invested.",
  },
};
