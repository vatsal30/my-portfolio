import { describe, expect, it } from "vitest";
import { formatINR, formatINRCompact, formatYearsMonths } from "../format";

describe("format", () => {
  it("uses Indian digit grouping", () => {
    expect(formatINR(100_000)).toBe("₹1,00,000");
    expect(formatINR(2_323_390.76)).toBe("₹23,23,391");
    expect(formatINR(-0.2)).toBe("₹0");
    expect(formatINR(Infinity)).toBe("—");
  });

  it("formats lakhs and crores compactly", () => {
    expect(formatINRCompact(2_323_390.76)).toBe("₹23.23 L");
    expect(formatINRCompact(15_000_000)).toBe("₹1.5 Cr");
    expect(formatINRCompact(99_999)).toBe("₹99,999");
  });

  it("formats durations", () => {
    expect(formatYearsMonths(200)).toBe("16 years 8 months");
    expect(formatYearsMonths(12)).toBe("1 year");
    expect(formatYearsMonths(13.5)).toBe("1 year 1 month");
  });
});
