import { describe, expect, it } from "vitest";
import { calculateBudget } from "../budget";

describe("calculateBudget", () => {
  it("passes an exact 50/30/20 split", () => {
    const r = calculateBudget({ income: 100_000, needs: 50_000, wants: 30_000, savings: 20_000 });
    expect(r.checks.map((c) => c.pct)).toEqual([50, 30, 20]);
    expect(r.allPass).toBe(true);
    expect(r.unallocated).toBe(0);
  });

  it("fails needs above 50% and savings below 20%", () => {
    const r = calculateBudget({ income: 100_000, needs: 60_000, wants: 25_000, savings: 15_000 });
    const byKey = Object.fromEntries(r.checks.map((c) => [c.key, c.pass]));
    expect(byKey).toEqual({ needs: false, wants: true, savings: false });
    expect(r.allPass).toBe(false);
  });

  it("flags spending above income", () => {
    const r = calculateBudget({ income: 50_000, needs: 25_000, wants: 20_000, savings: 10_000 });
    expect(r.overAllocated).toBe(true);
    expect(r.unallocated).toBe(-5_000);
    expect(r.allPass).toBe(false);
  });

  it("returns null shares when income is zero", () => {
    const r = calculateBudget({ income: 0, needs: 0, wants: 0, savings: 0 });
    expect(r.checks.every((c) => c.pct === null && !c.pass)).toBe(true);
  });

  it("uses custom targets", () => {
    const r = calculateBudget({
      income: 100_000, needs: 40_000, wants: 20_000, savings: 40_000,
      targets: { needsMaxPct: 40, wantsMaxPct: 20, savingsMinPct: 40 },
    });
    expect(r.allPass).toBe(true);
  });
});
