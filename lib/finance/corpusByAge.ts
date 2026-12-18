import { assertInRange, monthlyRate, toTodaysMoney } from "./math";

export interface CorpusByAgeInput {
  currentAge: number;
  /** Corpus you already have (₹). */
  currentCorpus: number;
  /** Monthly investment from now on (₹), added at the start of each month. */
  monthlyInvestment: number;
  /** Expected annual return (%), compounded monthly. */
  annualReturnPct: number;
  /** Yearly increase in the monthly investment (%). */
  annualStepUpPct?: number;
  /** Used to show each milestone in today's money (%). */
  inflationPct?: number;
  /** Last age to project to (default 60). */
  targetAge?: number;
  /** Show a milestone every N years of age (default 5), plus the target age. */
  milestoneEvery?: number;
}

export interface CorpusAgeRow {
  age: number;
  invested: number;
  corpus: number;
  corpusToday: number;
  isMilestone: boolean;
}

export interface CorpusByAgeResult {
  rows: CorpusAgeRow[];
  milestones: CorpusAgeRow[];
  finalCorpus: number;
  finalCorpusToday: number;
  totalInvested: number;
}

/** Year-by-year corpus projection from the current age up to the target age. */
export function calculateCorpusByAge(input: CorpusByAgeInput): CorpusByAgeResult {
  const { currentAge, currentCorpus, monthlyInvestment, annualReturnPct } = input;
  const stepUp = input.annualStepUpPct ?? 0;
  const inflation = input.inflationPct ?? 0;
  const targetAge = input.targetAge ?? 60;
  const every = input.milestoneEvery ?? 5;

  assertInRange("currentAge", currentAge, 0, 120);
  assertInRange("targetAge", targetAge, currentAge, 120);
  assertInRange("currentCorpus", currentCorpus, 0, 1e14);
  assertInRange("monthlyInvestment", monthlyInvestment, 0, 1e12);
  assertInRange("annualReturnPct", annualReturnPct, -50, 100);
  assertInRange("annualStepUpPct", stepUp, 0, 100);
  assertInRange("inflationPct", inflation, -20, 100);
  assertInRange("milestoneEvery", every, 1, 50);

  const i = monthlyRate(annualReturnPct);
  const startAge = Math.floor(currentAge);
  const endAge = Math.floor(targetAge);
  let balance = currentCorpus;
  let invested = currentCorpus;
  const rows: CorpusAgeRow[] = [];

  for (let age = startAge + 1, y = 1; age <= endAge; age++, y++) {
    const sip = monthlyInvestment * Math.pow(1 + stepUp / 100, y - 1);
    for (let m = 0; m < 12; m++) {
      balance = (balance + sip) * (1 + i);
      invested += sip;
    }
    rows.push({
      age,
      invested,
      corpus: balance,
      corpusToday: toTodaysMoney(balance, inflation, y),
      isMilestone: age % every === 0 || age === endAge,
    });
  }

  const last = rows[rows.length - 1];
  return {
    rows,
    milestones: rows.filter((r) => r.isMilestone),
    finalCorpus: last ? last.corpus : currentCorpus,
    finalCorpusToday: last ? last.corpusToday : currentCorpus,
    totalInvested: invested,
  };
}
