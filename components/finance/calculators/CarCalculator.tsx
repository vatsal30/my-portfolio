"use client";

import { useMemo } from "react";
import { Check, X } from "lucide-react";
import { calculateCarAffordability, RULE_20_4_10 } from "@/lib/finance/carAffordability";
import { formatINR, formatINRCompact, formatPct } from "@/lib/finance/format";
import { cn } from "@/lib/utils";
import { useNumberFields } from "../useNumberFields";
import { NumberField } from "../NumberField";
import { Panel, InvalidNotice } from "../Panel";
import { Stat } from "../Stat";
import { CalculatorGrid, ResetButton } from "../CalculatorGrid";

export function CarCalculator() {
  const { raw, setField, values, errors, reset } = useNumberFields({
    income: { defaultValue: 150000, min: 0, max: 1e11 },
    running: { defaultValue: 6000, min: 0, max: 1e10 },
    rate: { defaultValue: 9, min: 0, max: 30 },
    downPct: { defaultValue: 20, min: 0, max: 100 },
    years: { defaultValue: 4, min: 1, max: 10, integer: true },
    price: { defaultValue: 800000, min: 0, max: 1e11 },
  });

  const result = useMemo(() => {
    if (!values) return null;
    return calculateCarAffordability({
      monthlyIncome: values.income,
      monthlyRunningCost: values.running,
      loanRatePct: values.rate,
      downPaymentPct: values.downPct,
      loanYears: values.years,
      carPrice: values.price,
    });
  }, [values]);

  const cashOnly = !!values && values.downPct >= 100;

  return (
    <CalculatorGrid
      announce={
        result
          ? cashOnly
            ? `Paying cash: car costs ${result.costSharePct === null ? "—" : formatPct(result.costSharePct)} of income a month`
            : `Most you should spend on a car ${formatINRCompact(result.maxCarPrice)}`
          : undefined
      }
      inputs={
        <Panel title="Your numbers">
          <div className="space-y-5">
            <NumberField label="Monthly income" value={raw.income} onChange={(v) => setField("income", v)} min={0} max={1e11} step={5000} sliderMax={1000000} hint="gross; take-home is stricter" error={errors.income} />
            <NumberField label="Running costs a month" value={raw.running} onChange={(v) => setField("running", v)} min={0} max={1e10} step={500} sliderMax={50000} hint="fuel, insurance, service, parking" error={errors.running} />
            <NumberField label="Car loan rate" unit="pct" value={raw.rate} onChange={(v) => setField("rate", v)} min={0} max={30} step={0.05} sliderMax={20} error={errors.rate} />
            <div className="grid grid-cols-2 gap-4">
              <NumberField label="Down payment" unit="pct" value={raw.downPct} onChange={(v) => setField("downPct", v)} min={0} max={100} error={errors.downPct} />
              <NumberField label="Loan tenure" unit="years" value={raw.years} onChange={(v) => setField("years", v)} min={1} max={10} error={errors.years} />
            </div>
            <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
              <NumberField label="On-road price of the car" value={raw.price} onChange={(v) => setField("price", v)} min={0} max={1e11} step={10000} sliderMax={5000000} hint="to check one car" error={errors.price} />
            </div>
          </div>
          <ResetButton onClick={reset} />
        </Panel>
      }
      results={
        !result || !values ? (
          <InvalidNotice />
        ) : values.income === 0 ? (
          <p className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700 p-6 text-sm text-zinc-600 dark:text-zinc-400">
            Add your monthly income to size the budget.
          </p>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat
                emphasis
                label="Most you should spend"
                value={cashOnly ? "—" : formatINRCompact(result.maxCarPrice)}
                sub={cashOnly ? "Paying in full: no loan limit applies" : `on-road, with ${values.downPct}% down`}
              />
              <Stat label={`Monthly car budget (${RULE_20_4_10.maxCostSharePct}%)`} value={formatINR(result.monthlyBudget)} sub={`${formatINR(values.running)} goes to running costs`} />
              <Stat
                label="Room for an EMI"
                value={formatINR(result.maxEmi)}
                tone={result.maxEmi === 0 ? "bad" : "default"}
                sub={result.maxEmi === 0 ? "Running costs already use the budget" : `repays ${formatINRCompact(result.maxLoan)} over ${values.years} ${values.years === 1 ? "year" : "years"}`}
              />
            </div>

            <Panel title={`Checking a ${formatINRCompact(values.price)} car`}>
              <div className="grid gap-3 sm:grid-cols-3">
                <Stat label="Down payment" value={formatINR(result.downPayment)} sub={`loan ${formatINR(result.loan)}`} />
                <Stat label="EMI" value={formatINR(result.emi)} sub={result.loan > 0 ? `${formatINRCompact(result.totalInterest)} interest in total` : "No loan"} />
                <Stat
                  label="Car costs a month"
                  value={formatINR(result.monthlyCost)}
                  sub={result.costSharePct === null ? undefined : `${formatPct(result.costSharePct)} of income`}
                  tone={result.checks.find((c) => c.key === "cost")!.pass ? "good" : "bad"}
                />
              </div>
              <ul className="mt-6 space-y-3 text-sm">
                {result.checks.map((c) => (
                  <li key={c.key} className="flex items-center justify-between gap-3">
                    <span className="text-zinc-700 dark:text-zinc-300">{c.label}</span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 font-medium",
                        c.pass ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-400",
                      )}
                    >
                      {c.pass ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}
                      {c.pass ? "Pass" : "Over the limit"}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-sm text-zinc-600 dark:text-zinc-400">
                {result.allPass
                  ? "This car fits the 20/4/10 rule on your numbers."
                  : !result.checks.find((c) => c.key === "cost")!.pass && Number.isFinite(result.maxCarPrice) && result.maxCarPrice > 0
                    ? `This car doesn't fit the 20/4/10 rule on your numbers. At this down payment and tenure, about ${formatINRCompact(result.maxCarPrice)} on-road would.`
                    : "This car doesn't fit the 20/4/10 rule on your numbers. See the checks above."}
              </p>
            </Panel>
          </>
        )
      }
    />
  );
}
