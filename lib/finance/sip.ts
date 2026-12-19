import { assertInRange, monthlyRate, toTodaysMoney } from "./math";

export interface SipInput {
  /** Monthly investment in the first year (₹). */
  monthlyInvestment: number;
  /** Expected annual return (%), compounded monthly at return / 12. */
  annualReturnPct: number;
  /** Whole years of investing. */
  years: number;
  /** Increase in the monthly SIP at the start of each new year (%). */
  annualStepUpPct?: number;
  /** Used only to express results in today's money (%). */
  inflationPct?: number;
}

export interface SipYearRow {
  year: number;
  /** Monthly SIP during this year. */
  monthlyInvestment: number;
  /** Cumulative amount invested by the end of this year. */
  invested: number;
  /** Portfolio value at the end of this year. */
  value: number;
  gains: number;
  /** `value` expressed in today's money. */
  valueToday: number;
}

export interface SipResult {
  invested: number;
  finalValue: number;
  gains: number;
  finalValueToday: number;
  rows: SipYearRow[];
}

/**
 * Month-by-month SIP projection. Each month the SIP is added at the start of
 * the month and the whole balance then grows by return / 12. With a step-up,
 * the SIP rises by `annualStepUpPct` at the start of every year after the first.
 *
 * Without a step-up this equals the standard closed form
 * FV = P × [((1 + i)^n − 1) / i] × (1 + i).
 */
export function calculateSip(input: SipInput): SipResult {
  const { monthlyInvestment, annualReturnPct, years } = input;
  const stepUp = input.annualStepUpPct ?? 0;
  const inflation = input.inflationPct ?? 0;

  assertInRange("monthlyInvestment", monthlyInvestment, 0, 1e12);
  assertInRange("annualReturnPct", annualReturnPct, -50, 100);
  assertInRange("years", years, 0, 100);
  assertInRange("annualStepUpPct", stepUp, 0, 100);
  assertInRange("inflationPct", inflation, -20, 100);

  const i = monthlyRate(annualReturnPct);
  const wholeYears = Math.floor(years);
  const rows: SipYearRow[] = [];
  let balance = 0;
  let invested = 0;

  for (let year = 1; year <= wholeYears; year++) {
    const sip = monthlyInvestment * Math.pow(1 + stepUp / 100, year - 1);
    for (let m = 0; m < 12; m++) {
      balance = (balance + sip) * (1 + i);
      invested += sip;
    }
    rows.push({
      year,
      monthlyInvestment: sip,
      invested,
      value: balance,
      gains: balance - invested,
      valueToday: toTodaysMoney(balance, inflation, year),
    });
  }

  return {
    invested,
    finalValue: balance,
    gains: balance - invested,
    finalValueToday: toTodaysMoney(balance, inflation, wholeYears),
    rows,
  };
}
