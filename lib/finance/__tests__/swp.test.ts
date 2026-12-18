import { describe, expect, it } from "vitest";
import { calculateSwp } from "../swp";

describe("calculateSwp", () => {
  it("with 0% return and no inflation, the corpus lasts corpus / withdrawal months", () => {
    const r = calculateSwp({ corpus: 10_000_000, monthlyWithdrawal: 50_000, annualReturnPct: 0, inflationPct: 0 });
    expect(r.monthsLasted).toBeCloseTo(200, 9);
    expect(r.outlastsHorizon).toBe(false);
    expect(r.totalWithdrawn).toBeCloseTo(10_000_000, 4);
  });

  it("matches NPER(rate/12, −W, PV, 0, 1) when withdrawals don't rise", () => {
    const r = calculateSwp({ corpus: 10_000_000, monthlyWithdrawal: 100_000, annualReturnPct: 8, inflationPct: 0 });
    // Hand calculation: n = −ln(1 − PV·i / (W·(1+i))) / ln(1+i) = 163.36 months
    expect(r.monthsLasted).toBeCloseTo(163.36, 1);
  });

  it("inflation-linked withdrawals run out sooner", () => {
    const flat = calculateSwp({ corpus: 10_000_000, monthlyWithdrawal: 60_000, annualReturnPct: 8, inflationPct: 0 });
    const rising = calculateSwp({ corpus: 10_000_000, monthlyWithdrawal: 60_000, annualReturnPct: 8, inflationPct: 6 });
    expect(rising.monthsLasted).toBeLessThan(flat.monthsLasted);
    expect(rising.rows[1].monthlyWithdrawal).toBeCloseTo(63_600, 6);
  });

  it("flags a corpus that outlasts the horizon", () => {
    const r = calculateSwp({ corpus: 10_000_000, monthlyWithdrawal: 30_000, annualReturnPct: 8, inflationPct: 0, maxYears: 50 });
    expect(r.outlastsHorizon).toBe(true);
    expect(r.rows).toHaveLength(50);
    expect(r.endingCorpus).toBeGreaterThan(10_000_000);
  });

  it("year rows reconcile: opening − withdrawn + growth = closing", () => {
    const r = calculateSwp({ corpus: 5_000_000, monthlyWithdrawal: 40_000, annualReturnPct: 7, inflationPct: 5 });
    for (const row of r.rows) {
      expect(row.opening - row.withdrawn + row.growth).toBeCloseTo(row.closing, 4);
    }
  });

  it("handles a zero corpus", () => {
    const r = calculateSwp({ corpus: 0, monthlyWithdrawal: 10_000, annualReturnPct: 8, inflationPct: 6 });
    expect(r.monthsLasted).toBe(0);
    expect(r.rows).toHaveLength(0);
  });
});
