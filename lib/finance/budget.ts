import { assertInRange } from "./math";

export interface BudgetTargets {
  /** Needs should be at most this share of income (%). */
  needsMaxPct: number;
  /** Wants should be at most this share of income (%). */
  wantsMaxPct: number;
  /** Savings should be at least this share of income (%). */
  savingsMinPct: number;
}

export const DEFAULT_BUDGET_TARGETS: BudgetTargets = {
  needsMaxPct: 50,
  wantsMaxPct: 30,
  savingsMinPct: 20,
};

export interface BudgetInput {
  /** Monthly take-home income (₹). */
  income: number;
  needs: number;
  wants: number;
  savings: number;
  targets?: BudgetTargets;
}

export interface BudgetCheck {
  key: "needs" | "wants" | "savings";
  label: string;
  amount: number;
  /** Share of income (%), or null when income is zero. */
  pct: number | null;
  rule: "max" | "min";
  targetPct: number;
  pass: boolean;
}

export interface BudgetResult {
  checks: BudgetCheck[];
  allocated: number;
  /** Income left unassigned (negative when spending exceeds income). */
  unallocated: number;
  overAllocated: boolean;
  allPass: boolean;
}

/** 50/30/20 check: share of income per bucket, with pass/fail against the targets. */
export function calculateBudget(input: BudgetInput): BudgetResult {
  const { income, needs, wants, savings } = input;
  const targets = input.targets ?? DEFAULT_BUDGET_TARGETS;
  for (const [k, v] of Object.entries({ income, needs, wants, savings })) {
    assertInRange(k, v, 0, 1e12);
  }

  const pct = (x: number) => (income > 0 ? (x / income) * 100 : null);
  const allocated = needs + wants + savings;
  const unallocated = income - allocated;

  const checks: BudgetCheck[] = [
    { key: "needs", label: "Needs", amount: needs, pct: pct(needs), rule: "max", targetPct: targets.needsMaxPct, pass: false },
    { key: "wants", label: "Wants", amount: wants, pct: pct(wants), rule: "max", targetPct: targets.wantsMaxPct, pass: false },
    { key: "savings", label: "Savings", amount: savings, pct: pct(savings), rule: "min", targetPct: targets.savingsMinPct, pass: false },
  ];
  // Small epsilon so 50.0000001% from float noise still counts as 50%.
  const EPS = 1e-9;
  for (const c of checks) {
    if (c.pct === null) c.pass = false;
    else c.pass = c.rule === "max" ? c.pct <= c.targetPct + EPS : c.pct >= c.targetPct - EPS;
  }

  return {
    checks,
    allocated,
    unallocated,
    overAllocated: unallocated < 0,
    allPass: checks.every((c) => c.pass) && unallocated >= 0,
  };
}
