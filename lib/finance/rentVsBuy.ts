import { assertInRange, monthlyRate, toTodaysMoney } from "./math";
import { emiAmount } from "./emi";

export interface RentVsBuyInput {
  /** Price of the home today (₹). */
  homePrice: number;
  /** Down payment as a share of the price (%). */
  downPaymentPct: number;
  /** Stamp duty, registration and other one-time buying costs as a share of the price (%). */
  buyingCostsPct: number;
  /** Home loan interest rate (%). */
  loanRatePct: number;
  /** Home loan tenure in whole years. */
  loanYears: number;
  /** Yearly maintenance and property tax as a share of the home's current value (%). */
  maintenancePct: number;
  /** Yearly rise in the home's value (%). */
  appreciationPct: number;
  /** Monthly rent for a similar home today (₹). */
  monthlyRent: number;
  /** Yearly rent increase (%). */
  rentIncreasePct: number;
  /** Return on money invested instead of spent on the home (%). */
  investmentReturnPct: number;
  /** How many years to compare. */
  years: number;
  /** Used only to show the gap in today's money (%). */
  inflationPct?: number;
}

export interface RentVsBuyYearRow {
  year: number;
  homeValue: number;
  loanBalance: number;
  /** Home equity plus anything the buyer invested. */
  buyerNetWorth: number;
  /** Everything the renter invested instead. */
  renterNetWorth: number;
  /** buyer − renter; positive means buying is ahead. */
  difference: number;
}

export interface RentVsBuyResult {
  emi: number;
  upfront: number;
  rows: RentVsBuyYearRow[];
  final: RentVsBuyYearRow;
  /** `final.difference` in today's money. */
  finalDifferenceToday: number;
  /** First year in which buying is ahead and stays ahead to the end; null if it never is. */
  breakEvenYear: number | null;
}

/**
 * Compares net worth if you buy vs if you rent and invest the difference.
 *
 * Both start with the same cash: the buyer spends it on the down payment and
 * buying costs, the renter invests it. Every month, whoever has the lower
 * housing cost (EMI + maintenance vs rent) invests the gap, so both spend the
 * same each month. Investments grow at return ÷ 12; the home grows by the
 * appreciation rate once a year. Selling costs and taxes are ignored.
 */
export function calculateRentVsBuy(input: RentVsBuyInput): RentVsBuyResult {
  const inflation = input.inflationPct ?? 0;
  assertInRange("homePrice", input.homePrice, 0, 1e12);
  assertInRange("downPaymentPct", input.downPaymentPct, 0, 100);
  assertInRange("buyingCostsPct", input.buyingCostsPct, 0, 30);
  assertInRange("loanRatePct", input.loanRatePct, 0, 30);
  assertInRange("loanYears", input.loanYears, 1, 40);
  assertInRange("maintenancePct", input.maintenancePct, 0, 10);
  assertInRange("appreciationPct", input.appreciationPct, -20, 30);
  assertInRange("monthlyRent", input.monthlyRent, 0, 1e10);
  assertInRange("rentIncreasePct", input.rentIncreasePct, -20, 50);
  assertInRange("investmentReturnPct", input.investmentReturnPct, -50, 50);
  assertInRange("years", input.years, 1, 50);
  assertInRange("inflationPct", inflation, -20, 100);

  const down = (input.homePrice * input.downPaymentPct) / 100;
  const costs = (input.homePrice * input.buyingCostsPct) / 100;
  const loan = input.homePrice - down;
  const loanMonths = Math.round(input.loanYears * 12);
  const li = monthlyRate(input.loanRatePct);
  const emi = loan > 0 ? emiAmount(loan, input.loanRatePct, loanMonths) : 0;
  const ri = monthlyRate(input.investmentReturnPct);
  const years = Math.floor(input.years);

  let homeValue = input.homePrice;
  let balance = loan;
  let buyerPot = 0;
  let renterPot = down + costs;
  let month = 0;
  const rows: RentVsBuyYearRow[] = [];

  for (let year = 1; year <= years; year++) {
    const rent = input.monthlyRent * Math.pow(1 + input.rentIncreasePct / 100, year - 1);
    const maintenance = (homeValue * input.maintenancePct) / 100 / 12;
    for (let m = 0; m < 12; m++) {
      month += 1;
      let loanPayment = 0;
      if (balance > 1e-6 && month <= loanMonths) {
        const interest = balance * li;
        loanPayment = Math.min(emi, balance + interest);
        balance -= loanPayment - interest;
      }
      const buyerCost = loanPayment + maintenance;
      const gap = buyerCost - rent;
      // End-of-month contributions; existing pots earn a month's return first.
      buyerPot = buyerPot * (1 + ri) + Math.max(-gap, 0);
      renterPot = renterPot * (1 + ri) + Math.max(gap, 0);
    }
    homeValue *= 1 + input.appreciationPct / 100;
    const loanBalance = Math.max(balance, 0);
    const buyerNetWorth = homeValue - loanBalance + buyerPot;
    rows.push({
      year,
      homeValue,
      loanBalance,
      buyerNetWorth,
      renterNetWorth: renterPot,
      difference: buyerNetWorth - renterPot,
    });
  }

  let breakEvenYear: number | null = null;
  for (let k = rows.length - 1; k >= 0 && rows[k].difference >= 0; k--) breakEvenYear = rows[k].year;

  const final = rows[rows.length - 1];
  return {
    emi,
    upfront: down + costs,
    rows,
    final,
    finalDifferenceToday: toTodaysMoney(final.difference, inflation, years),
    breakEvenYear,
  };
}
