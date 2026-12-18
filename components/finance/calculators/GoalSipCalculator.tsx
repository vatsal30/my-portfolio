"use client";

import { useMemo } from "react";
import { calculateGoalSip } from "@/lib/finance/goalSip";
import { calculateSip } from "@/lib/finance/sip";
import { formatINR, formatINRCompact } from "@/lib/finance/format";
import { useNumberFields } from "../useNumberFields";
import { NumberField } from "../NumberField";
import { Panel, InvalidNotice } from "../Panel";
import { Stat } from "../Stat";
import { StackedBarChart, SERIES } from "../charts";
import { YearTable } from "../YearTable";
import { CalculatorGrid, ResetButton } from "../CalculatorGrid";

export function GoalSipCalculator() {
  const { raw, setField, values, errors, reset } = useNumberFields({
    target: { defaultValue: 2500000, min: 0, max: 1e13 },
    years: { defaultValue: 10, min: 1, max: 60, integer: true },
    inflation: { defaultValue: 6, min: 0, max: 20 },
    returnPct: { defaultValue: 12, min: 0, max: 50 },
  });

  const result = useMemo(() => {
    if (!values) return null;
    const goal = calculateGoalSip({
      targetToday: values.target,
      years: values.years,
      inflationPct: values.inflation,
      annualReturnPct: values.returnPct,
    });
    const path = calculateSip({ monthlyInvestment: goal.requiredMonthly, annualReturnPct: values.returnPct, years: values.years });
    return { goal, path };
  }, [values]);

  return (
    <CalculatorGrid
      announce={result ? `Monthly SIP needed ${formatINR(result.goal.requiredMonthly)}` : undefined}
      inputs={
        <Panel title="Your goal">
          <div className="space-y-5">
            <NumberField label="Goal cost today" value={raw.target} onChange={(v) => setField("target", v)} min={0} max={1e13} step={10000} sliderMax={20000000} error={errors.target} />
            <NumberField label="Years to goal" unit="years" value={raw.years} onChange={(v) => setField("years", v)} min={1} max={60} error={errors.years} />
            <NumberField label="Inflation" unit="pct" value={raw.inflation} onChange={(v) => setField("inflation", v)} min={0} max={20} step={0.1} hint="education & health often run higher" error={errors.inflation} />
            <NumberField label="Expected return" unit="pct" value={raw.returnPct} onChange={(v) => setField("returnPct", v)} min={0} max={50} step={0.1} sliderMax={30} hint="per year" error={errors.returnPct} />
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
              <Stat emphasis label="Monthly SIP needed" value={formatINR(result.goal.requiredMonthly)} sub={`for ${values.years} ${values.years === 1 ? "year" : "years"}`} />
              <Stat label="Goal at that time" value={formatINRCompact(result.goal.futureTarget)} sub={`${formatINRCompact(values.target)} today, inflated at ${values.inflation}% a year`} />
              <Stat label="You invest" value={formatINRCompact(result.goal.totalInvested)} sub={`Returns add ${formatINRCompact(result.goal.gains)}`} />
            </div>
            <Panel title="Path to the goal">
              <StackedBarChart
                title="Invested amount and gains on the way to the goal"
                summary={`A monthly SIP of ${formatINR(result.goal.requiredMonthly)} reaches ${formatINRCompact(result.goal.futureTarget)} in ${values.years} years.`}
                series={[SERIES.invested, SERIES.gains]}
                data={result.path.rows.map((r) => ({ label: `Y${r.year}`, values: [r.invested, Math.max(r.gains, 0)] }))}
              />
            </Panel>
            <YearTable
              caption="Year-by-year path"
              rows={result.path.rows}
              rowKey={(r) => r.year}
              columns={[
                { header: "Year", cell: (r) => String(r.year) },
                { header: "Invested", cell: (r) => formatINR(r.invested) },
                { header: "Value", cell: (r) => formatINR(r.value) },
                { header: "Goal progress", cell: (r) => (result.goal.futureTarget > 0 ? `${Math.min(100, (r.value / result.goal.futureTarget) * 100).toFixed(1)}%` : "—") },
              ]}
            />
          </>
        )
      }
    />
  );
}
