import { describe, expect, it } from "vitest";
import { calculateSip } from "../sip";
import { fvAnnuityDue } from "../math";

describe("calculateSip", () => {
  it("₹10,000/month at 12% for 10 years ≈ ₹23.2 lakh (standard monthly-compounding formula)", () => {
    const r = calculateSip({ monthlyInvestment: 10_000, annualReturnPct: 12, years: 10 });
    // Hand calculation: 10000 × ((1.01^120 − 1) / 0.01) × 1.01 = 23,23,390.76
    expect(r.finalValue).toBeCloseTo(2_323_390.76, 1);
    expect(r.invested).toBe(1_200_000);
    expect(r.gains).toBeCloseTo(1_123_390.76, 1);
    expect(r.rows).toHaveLength(10);
  });

  it("matches the closed-form annuity-due FV when there is no step-up", () => {
    const r = calculateSip({ monthlyInvestment: 5_000, annualReturnPct: 9.5, years: 17 });
    expect(r.finalValue).toBeCloseTo(fvAnnuityDue(5_000, 0.095 / 12, 17 * 12), 4);
  });

  it("applies the annual step-up at the start of each year", () => {
    const r = calculateSip({ monthlyInvestment: 10_000, annualReturnPct: 12, years: 10, annualStepUpPct: 10 });
    // Independent sum over years of FV(year's SIP) compounded to the end: 33,74,326.26
    expect(r.finalValue).toBeCloseTo(3_374_326.26, 1);
    expect(r.invested).toBeCloseTo(1_912_490.95, 1);
    expect(r.rows[1].monthlyInvestment).toBeCloseTo(11_000, 6);
  });

  it("handles a 0% return (value equals amount invested)", () => {
    const r = calculateSip({ monthlyInvestment: 1_000, annualReturnPct: 0, years: 5 });
    expect(r.finalValue).toBe(60_000);
    expect(r.gains).toBe(0);
  });

  it("returns zeros for a zero SIP or zero years", () => {
    expect(calculateSip({ monthlyInvestment: 0, annualReturnPct: 12, years: 10 }).finalValue).toBe(0);
    const r = calculateSip({ monthlyInvestment: 10_000, annualReturnPct: 12, years: 0 });
    expect(r.finalValue).toBe(0);
    expect(r.rows).toHaveLength(0);
  });

  it("expresses the result in today's money using inflation", () => {
    const r = calculateSip({ monthlyInvestment: 10_000, annualReturnPct: 12, years: 10, inflationPct: 6 });
    expect(r.finalValueToday).toBeCloseTo(r.finalValue / Math.pow(1.06, 10), 4);
  });

  it("stays finite for very large inputs", () => {
    const r = calculateSip({ monthlyInvestment: 1e10, annualReturnPct: 30, years: 60 });
    expect(Number.isFinite(r.finalValue)).toBe(true);
  });

  it("rejects invalid input", () => {
    expect(() => calculateSip({ monthlyInvestment: -1, annualReturnPct: 12, years: 10 })).toThrow(RangeError);
    expect(() => calculateSip({ monthlyInvestment: NaN, annualReturnPct: 12, years: 10 })).toThrow(RangeError);
  });
});
