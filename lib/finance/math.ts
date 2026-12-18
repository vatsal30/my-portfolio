/**
 * Shared math helpers for the finance calculators.
 *
 * Conventions used across every calculator (documented on each page too):
 * - The annual return is converted to a monthly rate as `annual / 12`
 *   (nominal monthly compounding). This is the convention used by most
 *   Indian SIP calculators and by `FV(rate/12, …)` in spreadsheets.
 * - Contributions are made at the START of each month (annuity due),
 *   i.e. spreadsheet `FV(…, type = 1)` / `PMT(…, type = 1)`.
 * - Inflation is applied yearly: today's money = nominal / (1 + inflation)^years.
 */

/** Convert an annual percentage (e.g. 12) to a monthly decimal rate (0.01). */
export function monthlyRate(annualPct: number): number {
  return annualPct / 100 / 12;
}

/**
 * Future value of a series of equal payments made at the start of each period.
 * FV = P × [((1 + i)^n − 1) / i] × (1 + i); when i = 0 it is simply P × n.
 */
export function fvAnnuityDue(payment: number, ratePerPeriod: number, periods: number): number {
  if (ratePerPeriod === 0) return payment * periods;
  return payment * ((Math.pow(1 + ratePerPeriod, periods) - 1) / ratePerPeriod) * (1 + ratePerPeriod);
}

/**
 * Payment needed at the start of each period to reach `futureValue`
 * (spreadsheet `PMT(rate, n, 0, -FV, 1)`).
 */
export function pmtAnnuityDue(futureValue: number, ratePerPeriod: number, periods: number): number {
  if (periods <= 0) return futureValue;
  if (ratePerPeriod === 0) return futureValue / periods;
  return (futureValue * ratePerPeriod) / ((Math.pow(1 + ratePerPeriod, periods) - 1) * (1 + ratePerPeriod));
}

/** Grow a value by `inflationPct` per year for `years` years. */
export function inflate(value: number, inflationPct: number, years: number): number {
  return value * Math.pow(1 + inflationPct / 100, years);
}

/** Express a future (nominal) value in today's money. */
export function toTodaysMoney(nominal: number, inflationPct: number, years: number): number {
  return nominal / Math.pow(1 + inflationPct / 100, years);
}

/** Throws a RangeError unless `value` is a finite number within [min, max]. */
export function assertInRange(name: string, value: number, min: number, max: number): void {
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new RangeError(`${name} must be a number between ${min} and ${max}; received ${value}`);
  }
}
