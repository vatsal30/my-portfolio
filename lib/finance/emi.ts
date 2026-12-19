import { assertInRange, monthlyRate } from "./math";

export interface EmiInput {
  /** Loan amount (₹). */
  principal: number;
  /** Annual interest rate (%), charged monthly at rate / 12. */
  annualRatePct: number;
  /** Loan tenure in whole years. */
  years: number;
  /** Extra amount paid towards principal every month (₹). Shortens the loan. */
  extraMonthly?: number;
}

export interface EmiYearRow {
  year: number;
  principalPaid: number;
  interestPaid: number;
  /** Outstanding balance at the end of the year. */
  closing: number;
}

export interface EmiSchedule {
  months: number;
  totalInterest: number;
  totalPaid: number;
  rows: EmiYearRow[];
}

export interface EmiResult {
  /** Regular EMI, paid at the end of each month. */
  emi: number;
  /** Without any extra payment. */
  base: EmiSchedule;
  /** With the extra monthly payment (same as `base` when there is none). */
  withExtra: EmiSchedule;
  interestSaved: number;
  monthsSaved: number;
}

/**
 * Standard reducing-balance EMI, paid at the end of each month:
 * EMI = P × i × (1 + i)ⁿ ÷ ((1 + i)ⁿ − 1), i = annual rate ÷ 12, n = months.
 * At 0% it is simply P ÷ n. Same as spreadsheet `PMT(rate/12, n, −P)`.
 */
export function emiAmount(principal: number, annualRatePct: number, months: number): number {
  if (months <= 0) return principal;
  const i = monthlyRate(annualRatePct);
  if (i === 0) return principal / months;
  const f = Math.pow(1 + i, months);
  return (principal * i * f) / (f - 1);
}

function schedule(principal: number, i: number, emi: number, extra: number, maxMonths: number): EmiSchedule {
  let balance = principal;
  let months = 0;
  let totalInterest = 0;
  let totalPaid = 0;
  const rows: EmiYearRow[] = [];
  let yearPrincipal = 0;
  let yearInterest = 0;

  // Small tolerance so float noise doesn't leave a ₹0.0000001 final month.
  while (balance > 1e-6 && months < maxMonths) {
    const interest = balance * i;
    const payment = Math.min(emi + extra, balance + interest);
    const toPrincipal = payment - interest;
    balance -= toPrincipal;
    months += 1;
    totalInterest += interest;
    totalPaid += payment;
    yearPrincipal += toPrincipal;
    yearInterest += interest;
    if (months % 12 === 0 || balance <= 1e-6) {
      rows.push({
        year: Math.ceil(months / 12),
        principalPaid: yearPrincipal,
        interestPaid: yearInterest,
        closing: Math.max(balance, 0),
      });
      yearPrincipal = 0;
      yearInterest = 0;
    }
  }
  return { months, totalInterest, totalPaid, rows };
}

/** EMI with a full amortization schedule, and the effect of paying extra each month. */
export function calculateEmi(input: EmiInput): EmiResult {
  const { principal, annualRatePct, years } = input;
  const extra = input.extraMonthly ?? 0;
  assertInRange("principal", principal, 0, 1e12);
  assertInRange("annualRatePct", annualRatePct, 0, 50);
  assertInRange("years", years, 1, 40);
  assertInRange("extraMonthly", extra, 0, 1e12);

  const n = Math.round(years * 12);
  const i = monthlyRate(annualRatePct);
  const emi = emiAmount(principal, annualRatePct, n);
  const base = schedule(principal, i, emi, 0, n);
  const withExtra = extra > 0 ? schedule(principal, i, emi, extra, n) : base;

  return {
    emi,
    base,
    withExtra,
    interestSaved: base.totalInterest - withExtra.totalInterest,
    monthsSaved: base.months - withExtra.months,
  };
}
