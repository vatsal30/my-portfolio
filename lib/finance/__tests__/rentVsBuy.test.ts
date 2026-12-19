import { describe, expect, it } from "vitest";
import { calculateRentVsBuy, type RentVsBuyInput } from "../rentVsBuy";

const base: RentVsBuyInput = {
  homePrice: 10_000_000,
  downPaymentPct: 20,
  buyingCostsPct: 7,
  loanRatePct: 8.5,
  loanYears: 20,
  maintenancePct: 0.5,
  appreciationPct: 5,
  monthlyRent: 30_000,
  rentIncreasePct: 5,
  investmentReturnPct: 11,
  years: 20,
  inflationPct: 6,
};

describe("calculateRentVsBuy", () => {
  it("with no interest, growth or rent, the renter is ahead by exactly the buying costs", () => {
    const r = calculateRentVsBuy({
      ...base,
      loanRatePct: 0,
      maintenancePct: 0,
      appreciationPct: 0,
      monthlyRent: 0,
      rentIncreasePct: 0,
      investmentReturnPct: 0,
      years: 20,
    });
    expect(r.final.loanBalance).toBeCloseTo(0, 4);
    expect(r.final.buyerNetWorth).toBeCloseTo(10_000_000, 2);
    expect(r.final.renterNetWorth).toBeCloseTo(10_700_000, 2);
    expect(r.final.difference).toBeCloseTo(-700_000, 2);
    expect(r.breakEvenYear).toBeNull();
  });

  it("produces one row per year with the loan paid off by the end of its tenure", () => {
    const r = calculateRentVsBuy(base);
    expect(r.rows).toHaveLength(20);
    expect(r.upfront).toBe(2_700_000);
    expect(r.emi).toBeCloseTo(69_425.86, 1);
    expect(r.final.loanBalance).toBeCloseTo(0, 2);
    expect(r.final.homeValue).toBeCloseTo(10_000_000 * Math.pow(1.05, 20), 2);
  });

  it("buying wins when the home appreciates far faster than investments grow", () => {
    const r = calculateRentVsBuy({ ...base, appreciationPct: 12, investmentReturnPct: 4 });
    expect(r.final.difference).toBeGreaterThan(0);
    expect(r.breakEvenYear).not.toBeNull();
  });
});
