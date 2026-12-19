"use client";

import { useMemo } from "react";
import { calculateEmergencyFund } from "@/lib/finance/emergencyFund";
import { formatINR, formatINRCompact, formatYearsMonths } from "@/lib/finance/format";
import { useNumberFields } from "../useNumberFields";
import { NumberField } from "../NumberField";
import { Panel, InvalidNotice } from "../Panel";
import { Stat } from "../Stat";
import { CalculatorGrid, ResetButton } from "../CalculatorGrid";

export function EmergencyFundCalculator() {
  const { raw, setField, values, errors, reset } = useNumberFields({
    essentials: { defaultValue: 50000, min: 0, max: 1e11 },
    saved: { defaultValue: 150000, min: 0, max: 1e13 },
    months: { defaultValue: 6, min: 1, max: 60, integer: true },
    contribution: { defaultValue: 20000, min: 0, max: 1e10 },
  });

  const result = useMemo(() => {
    if (!values) return null;
    return calculateEmergencyFund({
      monthlyEssentials: values.essentials,
      currentFund: values.saved,
      targetMonths: values.months,
      monthlyContribution: values.contribution,
    });
  }, [values]);

  const done = !!result && result.gap === 0;

  return (
    <CalculatorGrid
      announce={result ? (done ? "Your emergency fund is fully funded" : `${result.progressPct.toFixed(0)}% funded, ${formatINR(result.gap)} to go`) : undefined}
      inputs={
        <Panel title="Safety net">
          <div className="space-y-5">
            <NumberField label="Monthly essentials" value={raw.essentials} onChange={(v) => setField("essentials", v)} min={0} max={1e11} step={1000} sliderMax={500000} hint="rent, EMIs, food, bills, insurance" error={errors.essentials} />
            <NumberField label="Emergency fund today" value={raw.saved} onChange={(v) => setField("saved", v)} min={0} max={1e13} step={10000} sliderMax={5000000} error={errors.saved} />
            <NumberField label="Months to cover" unit="months" value={raw.months} onChange={(v) => setField("months", v)} min={1} max={60} sliderMax={24} hint="6 to 12 is common" error={errors.months} />
            <NumberField label="You can add each month" value={raw.contribution} onChange={(v) => setField("contribution", v)} min={0} max={1e10} step={1000} sliderMax={200000} error={errors.contribution} />
          </div>
          <ResetButton onClick={reset} />
        </Panel>
      }
      results={
        !result || !values ? (
          <InvalidNotice />
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat emphasis label="Target fund" value={formatINRCompact(result.target)} sub={`${values.months} × ${formatINR(values.essentials)}`} />
              <Stat
                label="Still needed"
                tone={done ? "good" : "default"}
                value={done ? "Fully funded" : formatINRCompact(result.gap)}
                sub={done ? `${formatINRCompact(values.saved - result.target)} above the target` : formatINR(result.gap)}
              />
              <Stat
                label="Time to target"
                value={done ? "Done" : result.monthsToTarget === null ? "—" : formatYearsMonths(result.monthsToTarget)}
                sub={done ? undefined : result.monthsToTarget === null ? "Add a monthly amount to get there" : `adding ${formatINR(values.contribution)} a month`}
              />
            </div>
            <Panel title="Progress">
              <div
                className="h-5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"
                role="progressbar"
                aria-label="Emergency fund progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(result.progressPct)}
              >
                <div className={done ? "h-full bg-emerald-500" : "h-full bg-purple-500"} style={{ width: `${result.progressPct}%` }} />
              </div>
              <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
                {values.essentials === 0
                  ? "Add your monthly essentials to see how long the fund would last."
                  : `Your fund covers ${result.monthsCovered.toFixed(1)} months of essentials today, against a goal of ${values.months}.`}
              </p>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                Keep it somewhere you can reach within a day or two without a loss, such as a savings account, sweep FD or liquid fund.
              </p>
            </Panel>
          </>
        )
      }
    />
  );
}
