import { describe, expect, it } from "vitest";
import { calculateFiNumber } from "../fiNumber";

describe("calculateFiNumber", () => {
  it("computes 25× and 33× of annual expenses, today and at retirement", () => {
    const r = calculateFiNumber({ monthlyExpenses: 50_000, inflationPct: 6, yearsToRetire: 25 });
    expect(r.annualExpensesToday).toBe(600_000);
    // 6,00,000 × 1.06^25 = 25,75,122.43
    expect(r.annualExpensesAtRetirement).toBeCloseTo(2_575_122.43, 1);
    const [t25, t33] = r.targets;
    expect(t25.today).toBe(15_000_000);
    expect(t25.nominal).toBeCloseTo(64_378_060.8, 0);
    expect(t25.withdrawalRatePct).toBeCloseTo(4, 9);
    expect(t33.today).toBe(19_800_000);
    expect(t33.nominal).toBeCloseTo(84_979_040.25, 0);
  });

  it("accepts custom multiples", () => {
    const r = calculateFiNumber({ monthlyExpenses: 10_000, inflationPct: 0, yearsToRetire: 0, multiples: [30] });
    expect(r.targets).toHaveLength(1);
    expect(r.targets[0].nominal).toBe(3_600_000);
  });
});
