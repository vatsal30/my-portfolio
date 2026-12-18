import { assertInRange, inflate } from "./math";

export interface FiNumberInput {
  /** Current monthly expenses in today's money (₹). */
  monthlyExpenses: number;
  /** Expected inflation until retirement (%). */
  inflationPct: number;
  /** Years until you plan to retire. */
  yearsToRetire: number;
  /** Multiples of annual expenses to compute (default 25× and 33×). */
  multiples?: number[];
}

export interface FiTarget {
  multiple: number;
  /** Implied safe withdrawal rate: 1 / multiple (25× ≈ 4%, 33× ≈ 3%). */
  withdrawalRatePct: number;
  /** FI number in today's money. */
  today: number;
  /** FI number in money of the retirement year. */
  nominal: number;
}

export interface FiNumberResult {
  annualExpensesToday: number;
  annualExpensesAtRetirement: number;
  targets: FiTarget[];
}

export const DEFAULT_FI_MULTIPLES = [25, 33];

/** FI number = annual expenses × multiple, today and at retirement. */
export function calculateFiNumber(input: FiNumberInput): FiNumberResult {
  const { monthlyExpenses, inflationPct, yearsToRetire } = input;
  const multiples = input.multiples ?? DEFAULT_FI_MULTIPLES;
  assertInRange("monthlyExpenses", monthlyExpenses, 0, 1e12);
  assertInRange("inflationPct", inflationPct, -20, 100);
  assertInRange("yearsToRetire", yearsToRetire, 0, 100);
  multiples.forEach((m) => assertInRange("multiple", m, 1, 200));

  const annualExpensesToday = monthlyExpenses * 12;
  const annualExpensesAtRetirement = inflate(annualExpensesToday, inflationPct, yearsToRetire);

  return {
    annualExpensesToday,
    annualExpensesAtRetirement,
    targets: multiples.map((multiple) => ({
      multiple,
      withdrawalRatePct: 100 / multiple,
      today: annualExpensesToday * multiple,
      nominal: annualExpensesAtRetirement * multiple,
    })),
  };
}
