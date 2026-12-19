import { assertInRange, monthlyRate, toTodaysMoney } from "./math";

export interface SwpInput {
  /** Starting corpus (₹). */
  corpus: number;
  /** Withdrawal per month in the first year (₹). */
  monthlyWithdrawal: number;
  /** Expected annual return on the remaining corpus (%), compounded monthly. */
  annualReturnPct: number;
  /** Yearly increase in the withdrawal to keep pace with inflation (%). */
  inflationPct: number;
  /** Stop projecting after this many years (default 100). */
  maxYears?: number;
}

export interface SwpYearRow {
  year: number;
  opening: number;
  /** Monthly withdrawal during this year. */
  monthlyWithdrawal: number;
  withdrawn: number;
  growth: number;
  closing: number;
  /** Closing balance in today's money. */
  closingToday: number;
}

export interface SwpResult {
  /** Months the corpus lasts, including the fraction of the final withdrawal it could cover. */
  monthsLasted: number;
  yearsLasted: number;
  /** True when the corpus was still positive at `maxYears`. */
  outlastsHorizon: boolean;
  totalWithdrawn: number;
  endingCorpus: number;
  rows: SwpYearRow[];
}

/**
 * Systematic withdrawal plan. Each month the withdrawal is taken at the start
 * of the month and the remainder grows by return / 12. The withdrawal rises by
 * `inflationPct` at the start of every year after the first.
 *
 * With zero inflation this matches the spreadsheet `NPER(rate/12, -W, PV, 0, 1)`.
 */
export function calculateSwp(input: SwpInput): SwpResult {
  const { corpus, monthlyWithdrawal, annualReturnPct, inflationPct } = input;
  const maxYears = input.maxYears ?? 100;
  assertInRange("corpus", corpus, 0, 1e14);
  assertInRange("monthlyWithdrawal", monthlyWithdrawal, 0, 1e12);
  assertInRange("annualReturnPct", annualReturnPct, -50, 100);
  assertInRange("inflationPct", inflationPct, -20, 100);
  assertInRange("maxYears", maxYears, 1, 200);

  const i = monthlyRate(annualReturnPct);
  const rows: SwpYearRow[] = [];
  let balance = corpus;
  let monthsLasted = 0;
  let totalWithdrawn = 0;
  let depleted = monthlyWithdrawal > 0 && corpus <= 0;

  for (let year = 1; year <= maxYears && !depleted; year++) {
    const w = monthlyWithdrawal * Math.pow(1 + inflationPct / 100, year - 1);
    const opening = balance;
    let withdrawn = 0;
    let growth = 0;

    for (let m = 0; m < 12; m++) {
      if (w > 0 && balance < w) {
        // Final, partial withdrawal: count the fraction of a month it covers.
        monthsLasted += balance / w;
        withdrawn += balance;
        balance = 0;
        depleted = true;
        break;
      }
      balance -= w;
      withdrawn += w;
      monthsLasted += 1;
      const g = balance * i;
      balance += g;
      growth += g;
      if (w > 0 && balance <= 0) {
        balance = 0;
        depleted = true;
        break;
      }
    }

    totalWithdrawn += withdrawn;
    rows.push({
      year,
      opening,
      monthlyWithdrawal: w,
      withdrawn,
      growth,
      closing: balance,
      closingToday: toTodaysMoney(balance, inflationPct, year),
    });
  }

  return {
    monthsLasted,
    yearsLasted: monthsLasted / 12,
    outlastsHorizon: !depleted,
    totalWithdrawn,
    endingCorpus: balance,
    rows,
  };
}
