import { describe, expect, it } from "vitest";
import { careerStart, yearsOfExperience } from "../career";

describe("career experience", () => {
  it("starts at the earliest job, ignoring education", () => {
    expect(careerStart()).toEqual({ year: 2021, month: 5 });
  });

  it("counts whole years from the start month", () => {
    expect(yearsOfExperience(new Date(2026, 3, 30))).toBe(4); // April 2026
    expect(yearsOfExperience(new Date(2026, 4, 1))).toBe(5); // May 2026
    expect(yearsOfExperience(new Date(2026, 11, 19))).toBe(5);
    expect(yearsOfExperience(new Date(2027, 4, 1))).toBe(6);
  });
});
