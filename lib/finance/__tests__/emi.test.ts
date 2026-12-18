import { describe, expect, it } from "vitest";
import { calculateEmi, emiAmount } from "../emi";

describe("emiAmount", () => {
  it("matches the standard ₹10 lakh at 10% for 10 years ≈ ₹13,215", () => {
    expect(emiAmount(1_000_000, 10, 120)).toBeCloseTo(13_215.07, 2);
  });
  it("is principal ÷ months at 0%", () => {
    expect(emiAmount(120_000, 0, 12)).toBe(10_000);
  });
});

describe("calculateEmi", () => {
  it("repays exactly the principal over the full tenure", () => {
    const r = calculateEmi({ principal: 5_000_000, annualRatePct: 8.5, years: 20 });
    expect(r.emi).toBeCloseTo(43_391.16, 1);
    expect(r.base.months).toBe(240);
    const principalPaid = r.base.rows.reduce((a, row) => a + row.principalPaid, 0);
    expect(principalPaid).toBeCloseTo(5_000_000, 2);
    expect(r.base.totalPaid).toBeCloseTo(r.emi * 240, 2);
    expect(r.base.rows.at(-1)!.closing).toBeCloseTo(0, 4);
    expect(r.interestSaved).toBe(0);
  });

  it("an extra monthly payment shortens the loan and saves interest", () => {
    const r = calculateEmi({ principal: 5_000_000, annualRatePct: 8.5, years: 20, extraMonthly: 10_000 });
    expect(r.withExtra.months).toBeLessThan(240);
    expect(r.monthsSaved).toBe(240 - r.withExtra.months);
    expect(r.interestSaved).toBeGreaterThan(0);
    const principalPaid = r.withExtra.rows.reduce((a, row) => a + row.principalPaid, 0);
    expect(principalPaid).toBeCloseTo(5_000_000, 2);
  });

  it("rejects out-of-range input", () => {
    expect(() => calculateEmi({ principal: -1, annualRatePct: 8, years: 10 })).toThrow(RangeError);
  });
});
