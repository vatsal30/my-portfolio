"use client";

import { useMemo } from "react";
import { calculateEmi } from "@/lib/finance/emi";
import { formatINR, formatINRCompact, formatYearsMonths } from "@/lib/finance/format";
import { useNumberFields } from "../useNumberFields";
import { NumberField } from "../NumberField";
import { Panel, InvalidNotice } from "../Panel";
import { Stat } from "../Stat";
import { LineChart, SERIES } from "../charts";
import { YearTable } from "../YearTable";
import { CalculatorGrid, ResetButton } from "../CalculatorGrid";

export function EmiCalculator() {
  const { raw, setField, values, errors, reset } = useNumberFields({
    principal: { defaultValue: 5000000, min: 0, max: 1e11 },
    rate: { defaultValue: 8.5, min: 0, max: 30 },
    years: { defaultValue: 20, min: 1, max: 40, integer: true },
    extra: { defaultValue: 0, min: 0, max: 1e10 },
  });

  const result = useMemo(() => {
    if (!values) return null;
    return calculateEmi({ principal: values.principal, annualRatePct: values.rate, years: values.years, extraMonthly: values.extra });
  }, [values]);

  const hasExtra = !!values && values.extra > 0;

  // Balance at the end of each year for both schedules, padded with zeros once a loan is closed.
  const chart = useMemo(() => {
    if (!result) return null;
    const n = result.base.rows.length;
    const pad = (rows: { closing: number }[]) => Array.from({ length: n }, (_, k) => rows[k]?.closing ?? 0);
    return { labels: result.base.rows.map((r) => `Y${r.year}`), base: pad(result.base.rows), extra: pad(result.withExtra.rows) };
  }, [result]);

  return (
    <CalculatorGrid
      announce={result ? `EMI ${formatINR(result.emi)} a month` : undefined}
      inputs={
        <Panel title="Loan">
          <div className="space-y-5">
            <NumberField label="Loan amount" value={raw.principal} onChange={(v) => setField("principal", v)} min={0} max={1e11} step={100000} sliderMax={20000000} error={errors.principal} />
            <NumberField label="Interest rate" unit="pct" value={raw.rate} onChange={(v) => setField("rate", v)} min={0} max={30} step={0.05} sliderMax={20} hint="per year" error={errors.rate} />
            <NumberField label="Tenure" unit="years" value={raw.years} onChange={(v) => setField("years", v)} min={1} max={40} error={errors.years} />
            <NumberField label="Extra each month" value={raw.extra} onChange={(v) => setField("extra", v)} min={0} max={1e10} step={1000} sliderMax={100000} hint="optional prepayment" error={errors.extra} />
          </div>
          <ResetButton onClick={reset} />
        </Panel>
      }
      results={
        !result || !values || !chart ? (
          <InvalidNotice />
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat emphasis label="Monthly EMI" value={formatINR(result.emi)} sub={`for ${values.years} ${values.years === 1 ? "year" : "years"}`} />
              <Stat label="Total interest" value={formatINRCompact(result.base.totalInterest)} sub={values.principal > 0 ? `${((result.base.totalInterest / values.principal) * 100).toFixed(0)}% of the loan` : undefined} />
              <Stat label="Total you pay" value={formatINRCompact(result.base.totalPaid)} sub={formatINR(result.base.totalPaid)} />
            </div>
            {hasExtra && (
              <div className="grid gap-3 sm:grid-cols-2">
                <Stat
                  tone="good"
                  label="Interest saved by paying extra"
                  value={formatINRCompact(result.interestSaved)}
                  sub={`You pay ${formatINRCompact(result.withExtra.totalInterest)} in interest instead`}
                />
                <Stat
                  tone="good"
                  label="Loan closes earlier by"
                  value={formatYearsMonths(result.monthsSaved)}
                  sub={`Done in ${formatYearsMonths(result.withExtra.months)}`}
                />
              </div>
            )}
            <Panel title="Outstanding balance">
              <LineChart
                title="Loan balance at the end of each year"
                summary={
                  hasExtra
                    ? `Paying ${formatINR(values.extra)} extra a month closes the loan in ${formatYearsMonths(result.withExtra.months)} instead of ${formatYearsMonths(result.base.months)}.`
                    : `The loan is repaid over ${formatYearsMonths(result.base.months)}.`
                }
                labels={chart.labels}
                lines={
                  hasExtra
                    ? [
                        { series: SERIES.balanceExtra, values: chart.extra },
                        { series: SERIES.balanceBase, values: chart.base },
                      ]
                    : [{ series: SERIES.balanceBase, values: chart.base }]
                }
              />
            </Panel>
            <YearTable
              caption={hasExtra ? "Year-by-year repayment, with the extra payment" : "Year-by-year repayment"}
              rows={result.withExtra.rows}
              rowKey={(r) => r.year}
              columns={[
                { header: "Year", cell: (r) => String(r.year) },
                { header: "Principal paid", cell: (r) => formatINR(r.principalPaid) },
                { header: "Interest paid", cell: (r) => formatINR(r.interestPaid) },
                { header: "Balance", cell: (r) => formatINR(r.closing) },
              ]}
            />
          </>
        )
      }
    />
  );
}
