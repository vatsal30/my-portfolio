import { describe, expect, it } from "vitest";
import { calculateEmergencyFund } from "../emergencyFund";

describe("calculateEmergencyFund", () => {
  it("computes target, gap, cover and time to target", () => {
    const r = calculateEmergencyFund({ monthlyEssentials: 50_000, currentFund: 120_000, targetMonths: 6, monthlyContribution: 25_000 });
    expect(r.target).toBe(300_000);
    expect(r.gap).toBe(180_000);
    expect(r.monthsCovered).toBeCloseTo(2.4, 10);
    expect(r.progressPct).toBeCloseTo(40, 10);
    expect(r.monthsToTarget).toBe(8); // 180,000 ÷ 25,000 = 7.2 → 8 months
  });

  it("is done when the fund already covers the target", () => {
    const r = calculateEmergencyFund({ monthlyEssentials: 40_000, currentFund: 500_000, targetMonths: 6, monthlyContribution: 0 });
    expect(r.gap).toBe(0);
    expect(r.progressPct).toBe(100);
    expect(r.monthsToTarget).toBe(0);
  });

  it("returns null when nothing is being added and there is a gap", () => {
    const r = calculateEmergencyFund({ monthlyEssentials: 40_000, currentFund: 0, targetMonths: 6, monthlyContribution: 0 });
    expect(r.monthsToTarget).toBeNull();
  });
});
