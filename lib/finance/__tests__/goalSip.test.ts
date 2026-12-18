import { describe, expect, it } from "vitest";
import { calculateGoalSip } from "../goalSip";
import { calculateSip } from "../sip";

describe("calculateGoalSip", () => {
  it("inflates the target and solves the monthly SIP with PMT (type = 1)", () => {
    const r = calculateGoalSip({ targetToday: 1_000_000, years: 10, inflationPct: 6, annualReturnPct: 12 });
    // 10,00,000 × 1.06^10 = 17,90,847.70; PMT(1%, 120, 0, −FV, 1) = 7,707.91
    expect(r.futureTarget).toBeCloseTo(1_790_847.7, 1);
    expect(r.requiredMonthly).toBeCloseTo(7_707.91, 2);
  });

  it("round-trips: investing the required SIP reaches the future target", () => {
    const g = calculateGoalSip({ targetToday: 2_500_000, years: 7, inflationPct: 7, annualReturnPct: 11 });
    const s = calculateSip({ monthlyInvestment: g.requiredMonthly, annualReturnPct: 11, years: 7 });
    expect(s.finalValue).toBeCloseTo(g.futureTarget, 4);
    expect(g.totalInvested + g.gains).toBeCloseTo(g.futureTarget, 4);
  });

  it("with 0% return the SIP is the future target split evenly", () => {
    const r = calculateGoalSip({ targetToday: 120_000, years: 1, inflationPct: 0, annualReturnPct: 0 });
    expect(r.requiredMonthly).toBeCloseTo(10_000, 6);
  });

  it("rejects zero years", () => {
    expect(() => calculateGoalSip({ targetToday: 1, years: 0, inflationPct: 6, annualReturnPct: 12 })).toThrow(RangeError);
  });
});
