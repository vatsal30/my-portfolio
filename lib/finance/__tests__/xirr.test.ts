import { describe, expect, it } from "vitest";
import { calculateXirr, dayNumber } from "../xirr";

describe("dayNumber", () => {
  it("parses ISO dates in UTC and rejects impossible ones", () => {
    expect(dayNumber("2021-01-01") - dayNumber("2020-01-01")).toBe(366);
    expect(dayNumber("2025-02-30")).toBeNaN();
    expect(dayNumber("01/02/2025")).toBeNaN();
  });
});

describe("calculateXirr", () => {
  it("matches the spreadsheet XIRR() documentation example (37.34%)", () => {
    const r = calculateXirr([
      { date: "2008-01-01", amount: -10000 },
      { date: "2008-03-01", amount: 2750 },
      { date: "2008-10-30", amount: 4250 },
      { date: "2009-02-15", amount: 3250 },
      { date: "2009-04-01", amount: 2750 },
    ]);
    expect(r.ratePct).toBeCloseTo(37.3362535, 5);
  });

  it("is the plain yearly return for one in, one out", () => {
    // 2021-01-01 → 2022-01-01 is exactly 365 days.
    const r = calculateXirr([
      { date: "2021-01-01", amount: -100000 },
      { date: "2022-01-01", amount: 110000 },
    ]);
    expect(r.ratePct).toBeCloseTo(10, 8);
    expect(r.gain).toBe(10000);
    expect(r.absoluteReturnPct).toBeCloseTo(10, 10);
    expect(r.days).toBe(365);
  });

  it("handles losses", () => {
    const r = calculateXirr([
      { date: "2021-01-01", amount: -100000 },
      { date: "2022-01-01", amount: 80000 },
    ]);
    expect(r.ratePct).toBeCloseTo(-20, 8);
  });

  it("does not depend on the order the flows are listed in", () => {
    const flows = [
      { date: "2023-01-10", amount: -50000 },
      { date: "2023-07-10", amount: -50000 },
      { date: "2025-12-01", amount: 130000 },
    ];
    expect(calculateXirr([...flows].reverse()).ratePct).toBeCloseTo(calculateXirr(flows).ratePct!, 10);
  });

  it("recovers the rate used to build a monthly SIP", () => {
    // ₹10,000 on the 1st of each month in 2024, valued on 2025-01-01 at 1% a month compounded daily-equivalent.
    const annual = 0.12;
    const end = dayNumber("2025-01-01");
    const flows = Array.from({ length: 12 }, (_, m) => ({ date: `2024-${String(m + 1).padStart(2, "0")}-01`, amount: -10000 }));
    const value = flows.reduce((a, f) => a + 10000 * Math.pow(1 + annual, (end - dayNumber(f.date)) / 365), 0);
    const r = calculateXirr([...flows, { date: "2025-01-01", amount: value }]);
    expect(r.ratePct).toBeCloseTo(12, 8);
  });

  it("returns null with a reason when there is nothing to solve", () => {
    expect(calculateXirr([{ date: "2024-01-01", amount: -1000 }]).reason).toBe("need-both-signs");
    expect(calculateXirr([{ date: "2024-01-01", amount: 1000 }]).ratePct).toBeNull();
  });

  it("finds very high and near-total-loss rates", () => {
    expect(calculateXirr([{ date: "2021-01-01", amount: -100 }, { date: "2022-01-01", amount: 1000 }]).ratePct).toBeCloseTo(900, 6);
    expect(calculateXirr([{ date: "2021-01-01", amount: -100 }, { date: "2022-01-01", amount: 1 }]).ratePct).toBeCloseTo(-99, 6);
  });

  it("rejects bad dates", () => {
    expect(() => calculateXirr([{ date: "2024-13-01", amount: -1 }, { date: "2024-01-01", amount: 2 }])).toThrow(RangeError);
  });
});
