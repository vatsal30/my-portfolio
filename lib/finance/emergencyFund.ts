import { assertInRange } from "./math";

export interface EmergencyFundInput {
  /** Monthly essential expenses: rent, EMIs, groceries, bills, insurance (₹). */
  monthlyEssentials: number;
  /** Money already set aside for emergencies (₹). */
  currentFund: number;
  /** How many months of essentials the fund should cover (commonly 6 to 12). */
  targetMonths: number;
  /** How much you can add to the fund each month (₹). */
  monthlyContribution: number;
}

export interface EmergencyFundResult {
  target: number;
  /** Amount still needed (0 once the target is met). */
  gap: number;
  /** Months of essentials the current fund covers. */
  monthsCovered: number;
  /** Progress towards the target, capped at 100. */
  progressPct: number;
  /** Whole months of contributions to close the gap; null when it can't close. */
  monthsToTarget: number | null;
}

/** Target = months × essentials; ignores interest on the fund, so the timeline is slightly conservative. */
export function calculateEmergencyFund(input: EmergencyFundInput): EmergencyFundResult {
  const { monthlyEssentials, currentFund, targetMonths, monthlyContribution } = input;
  assertInRange("monthlyEssentials", monthlyEssentials, 0, 1e12);
  assertInRange("currentFund", currentFund, 0, 1e14);
  assertInRange("targetMonths", targetMonths, 1, 60);
  assertInRange("monthlyContribution", monthlyContribution, 0, 1e12);

  const target = monthlyEssentials * targetMonths;
  const gap = Math.max(target - currentFund, 0);
  const monthsCovered = monthlyEssentials > 0 ? currentFund / monthlyEssentials : Infinity;
  const progressPct = target > 0 ? Math.min((currentFund / target) * 100, 100) : 100;
  const monthsToTarget = gap === 0 ? 0 : monthlyContribution > 0 ? Math.ceil(gap / monthlyContribution - 1e-9) : null;

  return { target, gap, monthsCovered, progressPct, monthsToTarget };
}
