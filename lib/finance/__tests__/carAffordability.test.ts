import { describe, expect, it } from "vitest";
import { calculateCarAffordability, loanFromEmi } from "../carAffordability";
import { emiAmount } from "../emi";

const base = {
  monthlyIncome: 150000,
  monthlyRunningCost: 6000,
  loanRatePct: 9,
  downPaymentPct: 20,
  loanYears: 4,
  carPrice: 800000,
};

describe("loanFromEmi", () => {
  it("is the exact inverse of the EMI formula", () => {
    const emi = emiAmount(640000, 9, 48);
    expect(loanFromEmi(emi, 9, 48)).toBeCloseTo(640000, 4);
  });
  it("is EMI × months at 0%", () => {
    expect(loanFromEmi(5000, 0, 48)).toBe(240000);
  });
});

describe("calculateCarAffordability", () => {
  it("sizes the budget from the 10% rule", () => {
    const r = calculateCarAffordability(base);
    expect(r.monthlyBudget).toBe(15000);
    expect(r.maxEmi).toBe(9000);
    // 9,000 EMI at 9% for 48 months repays ≈ ₹3.62 lakh; at 20% down that's a ≈ ₹4.52 lakh car.
    expect(r.maxLoan).toBeCloseTo(loanFromEmi(9000, 9, 48), 6);
    expect(r.maxCarPrice).toBeCloseTo(r.maxLoan / 0.8, 6);
    expect(emiAmount(r.maxCarPrice * 0.8, 9, 48)).toBeCloseTo(9000, 6);
  });

  it("checks a specific car against all three rules", () => {
    const r = calculateCarAffordability(base);
    expect(r.downPayment).toBe(160000);
    expect(r.loan).toBe(640000);
    expect(r.emi).toBeCloseTo(emiAmount(640000, 9, 48), 8);
    expect(r.monthlyCost).toBeCloseTo(r.emi + 6000, 8);
    expect(r.checks.find((c) => c.key === "down")!.pass).toBe(true);
    expect(r.checks.find((c) => c.key === "tenure")!.pass).toBe(true);
    // ≈ ₹15.9k + ₹6k on ₹1.5 lakh income is ≈ 14.6%: over 10%.
    expect(r.checks.find((c) => c.key === "cost")!.pass).toBe(false);
    expect(r.allPass).toBe(false);
  });

  it("passes a car that fits", () => {
    const r = calculateCarAffordability({ ...base, carPrice: 400000 });
    expect(r.allPass).toBe(true);
  });

  it("gives no loan room when running costs eat the budget", () => {
    const r = calculateCarAffordability({ ...base, monthlyRunningCost: 20000 });
    expect(r.maxEmi).toBe(0);
    expect(r.maxCarPrice).toBe(0);
  });

  it("treats a cash purchase as passing the tenure rule", () => {
    const r = calculateCarAffordability({ ...base, downPaymentPct: 100, loanYears: 7, carPrice: 300000 });
    expect(r.loan).toBe(0);
    expect(r.emi).toBe(0);
    expect(r.checks.find((c) => c.key === "tenure")!.pass).toBe(true);
    expect(r.maxCarPrice).toBeNaN();
  });

  it("flags a long loan and a small down payment", () => {
    const r = calculateCarAffordability({ ...base, downPaymentPct: 10, loanYears: 7, carPrice: 300000 });
    expect(r.checks.find((c) => c.key === "down")!.pass).toBe(false);
    expect(r.checks.find((c) => c.key === "tenure")!.pass).toBe(false);
  });
});
