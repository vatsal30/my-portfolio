"use client";

import { useMemo } from "react";
import { calculateSip } from "@/lib/finance/sip";
import { formatINR, formatINRCompact } from "@/lib/finance/format";
import { useNumberFields } from "../useNumberFields";
import { NumberField } from "../NumberField";
import { Panel, InvalidNotice } from "../Panel";
import { Stat } from "../Stat";
import { StackedBarChart, SERIES } from "../charts";
import { YearTable } from "../YearTable";
import { CalculatorGrid, ResetButton } from "../CalculatorGrid";

export function SipCalculator() {
  const { raw, setField, values, errors, reset } = useNumberFields({
    monthly: { defaultValue: 10000, min: 0, max: 1e10 },
    returnPct: { defaultValue: 12, min: 0, max: 50 },
    years: { defaultValue: 10, min: 1, max: 60, integer: true },
    stepUp: { defaultValue: 0, min: 0, max: 50 },
    inflation: { defaultValue: 6, min: 0, max: 20 },
  });

  const result = useMemo(() => {
    if (!values) return null;
    return calculateSip({
      monthlyInvestment: values.monthly,
      annualReturnPct: values.returnPct,
      years: values.years,
      annualStepUpPct: values.stepUp,
      inflationPct: values.inflation,
    });
  }, [values]);

  return (
    <CalculatorGrid
      announce={result ? `Final value ${formatINRCompact(result.finalValue)}` : undefined}
      inputs={
        <Panel title="Inputs">
          <div className="space-y-5">
            <NumberField label="Monthly SIP" value={raw.monthly} onChange={(v) => setField("monthly", v)} min={0} max={1e10} step={500} sliderMax={200000} error={errors.monthly} />
            <NumberField label="Expected return" unit="pct" value={raw.returnPct} onChange={(v) => setField("returnPct", v)} min={0} max={50} step={0.1} sliderMax={30} hint="per year" error={errors.returnPct} />
            <NumberField label="Time period" unit="years" value={raw.years} onChange={(v) => setField("years", v)} min={1} max={60} error={errors.years} />
            <NumberField label="Annual step-up" unit="pct" value={raw.stepUp} onChange={(v) => setField("stepUp", v)} min={0} max={50} step={0.5} sliderMax={25} hint="optional" error={errors.stepUp} />
            <NumberField label="Inflation" unit="pct" value={raw.inflation} onChange={(v) => setField("inflation", v)} min={0} max={20} step={0.1} hint="for today's money" error={errors.inflation} />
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
              <Stat emphasis label="Final value" value={formatINRCompact(result.finalValue)} sub={`${formatINR(result.finalValue)} · ${formatINRCompact(result.finalValueToday)} in today's money`} />
              <Stat label="Invested" value={formatINRCompact(result.invested)} sub={formatINR(result.invested)} />
              <Stat label="Gains" value={formatINRCompact(result.gains)} sub={result.invested > 0 ? `${(result.finalValue / result.invested).toFixed(2)}× your money` : undefined} />
            </div>
            <Panel title="Growth by year">
              <StackedBarChart
                title="Invested amount and gains by year"
                summary={`After ${values.years} years, ${formatINRCompact(result.invested)} invested grows to ${formatINRCompact(result.finalValue)}.`}
                series={[SERIES.invested, SERIES.gains]}
                data={result.rows.map((r) => ({ label: `Y${r.year}`, values: [r.invested, Math.max(r.gains, 0)] }))}
              />
            </Panel>
            <YearTable
              caption="Year-by-year breakdown"
              rows={result.rows}
              rowKey={(r) => r.year}
              columns={[
                { header: "Year", cell: (r) => String(r.year) },
                { header: "Monthly SIP", cell: (r) => formatINR(r.monthlyInvestment) },
                { header: "Invested", cell: (r) => formatINR(r.invested) },
                { header: "Gains", cell: (r) => formatINR(r.gains) },
                { header: "Value", cell: (r) => formatINR(r.value) },
                { header: "Today's money", cell: (r) => formatINR(r.valueToday) },
              ]}
            />
          </>
        )
      }
    />
  );
}
