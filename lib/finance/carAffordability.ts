import { assertInRange, monthlyRate } from "./math";
import { emiAmount } from "./emi";

/**
 * Car affordability with the 20/4/10 rule of thumb:
 * at least 20% down, a loan of at most 4 years, and total car costs
 * (EMI + fuel, insurance and upkeep) within 10% of monthly income.
 */

export interface CarRules {
  minDownPaymentPct: number;
  maxLoanYears: number;
  maxCostSharePct: number;
}

export const RULE_20_4_10: CarRules = { minDownPaymentPct: 20, maxLoanYears: 4, maxCostSharePct: 10 };

export interface CarAffordabilityInput {
  /** Monthly income (₹). The rule is usually stated on gross income; take-home is stricter. */
  monthlyIncome: number;
  /** Fuel, insurance, servicing and parking per month (₹). */
  monthlyRunningCost: number;
  /** Car loan interest rate (%). */
  loanRatePct: number;
  /** Down payment you plan to make, as a share of the on-road price (%). */
  downPaymentPct: number;
  /** Loan tenure in whole years. */
  loanYears: number;
  /** On-road price of the car you are looking at (₹). */
  carPrice: number;
  rules?: CarRules;
}

export interface CarCheck {
  key: "down" | "tenure" | "cost";
  label: string;
  pass: boolean;
}

export interface CarAffordabilityResult {
  /** Income × the cost share: the most the car should cost you each month. */
  monthlyBudget: number;
  /** What is left for the EMI after running costs (never below 0). */
  maxEmi: number;
  /** Biggest loan that maxEmi repays over the tenure. */
  maxLoan: number;
  /** Most expensive car that fits the budget at your down payment %. */
  maxCarPrice: number;
  /** For the car you entered: */
  downPayment: number;
  loan: number;
  emi: number;
  totalInterest: number;
  monthlyCost: number;
  /** monthlyCost ÷ income × 100; null with zero income. */
  costSharePct: number | null;
  checks: CarCheck[];
  allPass: boolean;
}

/** Inverse of the EMI formula: the loan a given EMI repays. Loan = EMI × ((1+i)ⁿ − 1) ÷ (i(1+i)ⁿ). */
export function loanFromEmi(emi: number, annualRatePct: number, months: number): number {
  if (months <= 0 || emi <= 0) return 0;
  const i = monthlyRate(annualRatePct);
  if (i === 0) return emi * months;
  const f = Math.pow(1 + i, months);
  return (emi * (f - 1)) / (i * f);
}

export function calculateCarAffordability(input: CarAffordabilityInput): CarAffordabilityResult {
  const rules = input.rules ?? RULE_20_4_10;
  assertInRange("monthlyIncome", input.monthlyIncome, 0, 1e11);
  assertInRange("monthlyRunningCost", input.monthlyRunningCost, 0, 1e10);
  assertInRange("loanRatePct", input.loanRatePct, 0, 40);
  assertInRange("downPaymentPct", input.downPaymentPct, 0, 100);
  assertInRange("loanYears", input.loanYears, 0, 10);
  assertInRange("carPrice", input.carPrice, 0, 1e11);

  const months = Math.round(input.loanYears * 12);
  const monthlyBudget = (input.monthlyIncome * rules.maxCostSharePct) / 100;
  const maxEmi = Math.max(monthlyBudget - input.monthlyRunningCost, 0);
  const financedShare = 1 - input.downPaymentPct / 100;
  const maxLoan = financedShare > 0 ? loanFromEmi(maxEmi, input.loanRatePct, months) : 0;
  // With no loan (100% down or 0 years), the budget only has to cover running costs; the car price is then cash on hand.
  const maxCarPrice = financedShare > 0 && months > 0 ? maxLoan / financedShare : NaN;

  const downPayment = (input.carPrice * input.downPaymentPct) / 100;
  const loan = input.carPrice - downPayment;
  const emi = loan > 0 && months > 0 ? emiAmount(loan, input.loanRatePct, months) : 0;
  const totalInterest = loan > 0 && months > 0 ? emi * months - loan : 0;
  const monthlyCost = emi + input.monthlyRunningCost;
  const costSharePct = input.monthlyIncome > 0 ? (monthlyCost / input.monthlyIncome) * 100 : null;

  const EPS = 1e-9;
  const checks: CarCheck[] = [
    { key: "down", label: `At least ${rules.minDownPaymentPct}% down`, pass: input.downPaymentPct >= rules.minDownPaymentPct - EPS },
    { key: "tenure", label: `Loan of ${rules.maxLoanYears} years or less`, pass: loan <= 0 || input.loanYears <= rules.maxLoanYears },
    {
      key: "cost",
      label: `Car costs within ${rules.maxCostSharePct}% of income`,
      pass: costSharePct !== null && costSharePct <= rules.maxCostSharePct + EPS,
    },
  ];

  return {
    monthlyBudget,
    maxEmi,
    maxLoan,
    maxCarPrice,
    downPayment,
    loan,
    emi,
    totalInterest,
    monthlyCost,
    costSharePct,
    checks,
    allPass: checks.every((c) => c.pass),
  };
}
