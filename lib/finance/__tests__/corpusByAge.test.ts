import { describe, expect, it } from "vitest";
import { calculateCorpusByAge } from "../corpusByAge";
import { calculateSip } from "../sip";

describe("calculateCorpusByAge", () => {
  it("compounds an existing corpus monthly", () => {
    const r = calculateCorpusByAge({ currentAge: 30, currentCorpus: 1_000_000, monthlyInvestment: 0, annualReturnPct: 12, targetAge: 40 });
    // 10,00,000 × 1.01^120 = 33,00,386.89
    expect(r.finalCorpus).toBeCloseTo(3_300_386.89, 1);
    expect(r.rows).toHaveLength(10);
  });

  it("equals SIP value + grown corpus (superposition)", () => {
    const r = calculateCorpusByAge({ currentAge: 28, currentCorpus: 500_000, monthlyInvestment: 25_000, annualReturnPct: 11, annualStepUpPct: 5, targetAge: 50 });
    const sip = calculateSip({ monthlyInvestment: 25_000, annualReturnPct: 11, years: 22, annualStepUpPct: 5 });
    const grown = 500_000 * Math.pow(1 + 0.11 / 12, 22 * 12);
    expect(r.finalCorpus).toBeCloseTo(sip.finalValue + grown, 2);
  });

  it("marks every 5th age and the target age as milestones", () => {
    const r = calculateCorpusByAge({ currentAge: 27, currentCorpus: 0, monthlyInvestment: 10_000, annualReturnPct: 10, targetAge: 58 });
    expect(r.milestones.map((m) => m.age)).toEqual([30, 35, 40, 45, 50, 55, 58]);
  });

  it("returns the current corpus when already at the target age", () => {
    const r = calculateCorpusByAge({ currentAge: 60, currentCorpus: 123, monthlyInvestment: 10, annualReturnPct: 10, targetAge: 60 });
    expect(r.rows).toHaveLength(0);
    expect(r.finalCorpus).toBe(123);
  });

  it("rejects a target age below the current age", () => {
    expect(() => calculateCorpusByAge({ currentAge: 40, currentCorpus: 0, monthlyInvestment: 0, annualReturnPct: 10, targetAge: 30 })).toThrow(RangeError);
  });
});
