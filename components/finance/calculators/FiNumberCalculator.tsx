"use client";

import { useMemo } from "react";
import { calculateFiNumber } from "@/lib/finance/fiNumber";
import { formatINR, formatINRCompact } from "@/lib/finance/format";
import { useNumberFields } from "../useNumberFields";
import { NumberField } from "../NumberField";
import { Panel, InvalidNotice } from "../Panel";
import { Stat } from "../Stat";
import { CalculatorGrid, ResetButton } from "../CalculatorGrid";

export function FiNumberCalculator() {
  const { raw, setField, values, errors, reset } = useNumberFields({
    expenses: { defaultValue: 50000, min: 0, max: 1e10 },
    inflation: { defaultValue: 6, min: 0, max: 20 },
    years: { defaultValue: 25, min: 0, max: 80, integer: true },
    lowMultiple: { defaultValue: 25, min: 1, max: 100 },
    highMultiple: { defaultValue: 33, min: 1, max: 100 },
  });

  const result = useMemo(() => {
    if (!values) return null;
    return calculateFiNumber({
      monthlyExpenses: values.expenses,
      inflationPct: values.inflation,
      yearsToRetire: values.years,
      multiples: [values.lowMultiple, values.highMultiple],
    });
  }, [values]);

  return (
    <CalculatorGrid
      announce={result ? `FI number at retirement ${formatINRCompact(result.targets[0].nominal)}` : undefined}
      inputs={
        <Panel title="Inputs">
          <div className="space-y-5">
            <NumberField label="Monthly expenses today" value={raw.expenses} onChange={(v) => setField("expenses", v)} min={0} max={1e10} step={1000} sliderMax={500000} error={errors.expenses} />
            <NumberField label="Inflation" unit="pct" value={raw.inflation} onChange={(v) => setField("inflation", v)} min={0} max={20} step={0.1} error={errors.inflation} />
            <NumberField label="Years to retirement" unit="years" value={raw.years} onChange={(v) => setField("years", v)} min={0} max={80} sliderMax={50} error={errors.years} />
            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-zinc-100 dark:border-zinc-800">
              <NumberField label="Multiple A" unit="times" value={raw.lowMultiple} onChange={(v) => setField("lowMultiple", v)} min={1} max={100} sliderMax={50} error={errors.lowMultiple} />
              <NumberField label="Multiple B" unit="times" value={raw.highMultiple} onChange={(v) => setField("highMultiple", v)} min={1} max={100} sliderMax={50} error={errors.highMultiple} />
            </div>
          </div>
          <ResetButton onClick={reset} />
        </Panel>
      }
      results={
        !result || !values ? (
          <InvalidNotice />
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Stat label="Annual expenses today" value={formatINRCompact(result.annualExpensesToday)} sub={formatINR(result.annualExpensesToday)} />
              <Stat
                label={`Annual expenses in ${values.years} ${values.years === 1 ? "year" : "years"}`}
                value={formatINRCompact(result.annualExpensesAtRetirement)}
                sub={formatINR(result.annualExpensesAtRetirement)}
              />
            </div>
            {result.targets.map((t, i) => (
              <Panel key={i} title={`${t.multiple}× annual expenses · ≈${t.withdrawalRatePct.toFixed(1)}% withdrawal rate`}>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Stat emphasis={i === 0} label="FI number in today's money" value={formatINRCompact(t.today)} sub={formatINR(t.today)} />
                  <Stat emphasis={i === 0} label="FI number at retirement" value={formatINRCompact(t.nominal)} sub={formatINR(t.nominal)} />
                </div>
              </Panel>
            ))}
          </>
        )
      }
    />
  );
}
