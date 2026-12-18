import { assertInRange, fvAnnuityDue, inflate, monthlyRate, pmtAnnuityDue } from "./math";

export interface GoalSipInput {
  /** What the goal costs in today's money (₹). */
  targetToday: number;
  /** Whole years until the goal. */
  years: number;
  /** Expected inflation for this goal (%). */
  inflationPct: number;
  /** Expected annual return (%), compounded monthly. */
  annualReturnPct: number;
}

export interface GoalSipResult {
  /** The goal's cost in future (nominal) money: target × (1 + inflation)^years. */
  futureTarget: number;
  /** SIP needed at the start of each month (spreadsheet PMT with type = 1). */
  requiredMonthly: number;
  totalInvested: number;
  gains: number;
}

/** Reverse SIP: from a goal in today's money to the monthly SIP that reaches it. */
export function calculateGoalSip(input: GoalSipInput): GoalSipResult {
  const { targetToday, years, inflationPct, annualReturnPct } = input;
  assertInRange("targetToday", targetToday, 0, 1e14);
  assertInRange("years", years, 1, 100);
  assertInRange("inflationPct", inflationPct, -20, 100);
  assertInRange("annualReturnPct", annualReturnPct, -50, 100);

  const months = Math.round(years * 12);
  const i = monthlyRate(annualReturnPct);
  const futureTarget = inflate(targetToday, inflationPct, years);
  const requiredMonthly = pmtAnnuityDue(futureTarget, i, months);
  const totalInvested = requiredMonthly * months;
  // Recompute FV from the payment so gains are exactly consistent.
  const reached = fvAnnuityDue(requiredMonthly, i, months);

  return {
    futureTarget,
    requiredMonthly,
    totalInvested,
    gains: reached - totalInvested,
  };
}
