"use client";

import { useMemo } from "react";
import { calculateSwp } from "@/lib/finance/swp";
import { formatINR, formatINRCompact, formatYearsMonths } from "@/lib/finance/format";
import { useNumberFields } from "../useNumberFields";
import { NumberField } from "../NumberField";
import { Panel, InvalidNotice } from "../Panel";
import { Stat } from "../Stat";
import { LineChart, SERIES } from "../charts";
import { YearTable } from "../YearTable";
import { CalculatorGrid, ResetButton } from "../CalculatorGrid";

const HORIZON_YEARS = 100;

export function SwpCalculator() {
  const { raw, setField, values, errors, reset } = useNumberFields({
    corpus: { defaultValue: 10000000, min: 0, max: 1e13 },
    withdrawal: { defaultValue: 50000, min: 0, max: 1e10 },
    returnPct: { defaultValue: 8, min: 0, max: 50 },
    inflation: { defaultValue: 6, min: 0, max: 20 },
  });

  const result = useMemo(() => {
    if (!values) return null;
    return calculateSwp({
      corpus: values.corpus,
      monthlyWithdrawal: values.withdrawal,
      annualReturnPct: values.returnPct,
      inflationPct: values.inflation,
      maxYears: HORIZON_YEARS,
    });
  }, [values]);

  const firstYearRate = values && values.corpus > 0 ? ((values.withdrawal * 12) / values.corpus) * 100 : null;

  return (
    <CalculatorGrid
      announce={result ? (result.outlastsHorizon ? `Corpus lasts over ${HORIZON_YEARS} years` : `Corpus lasts ${formatYearsMonths(result.monthsLasted)}`) : undefined}
      inputs={
        <Panel title="Inputs">
          <div className="space-y-5">
            <NumberField label="Corpus" value={raw.corpus} onChange={(v) => setField("corpus", v)} min={0} max={1e13} step={100000} sliderMax={100000000} error={errors.corpus} />
            <NumberField label="Monthly withdrawal" value={raw.withdrawal} onChange={(v) => setField("withdrawal", v)} min={0} max={1e10} step={1000} sliderMax={500000} hint="first year" error={errors.withdrawal} />
            <NumberField label="Expected return" unit="pct" value={raw.returnPct} onChange={(v) => setField("returnPct", v)} min={0} max={50} step={0.1} sliderMax={20} hint="on what's left" error={errors.returnPct} />
            <NumberField label="Inflation" unit="pct" value={raw.inflation} onChange={(v) => setField("inflation", v)} min={0} max={20} step={0.1} hint="withdrawal rises yearly" error={errors.inflation} />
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
              <Stat
                emphasis
                label="Corpus lasts"
                tone={result.outlastsHorizon ? "good" : "default"}
                value={
                  values.withdrawal === 0
                    ? "Indefinitely"
                    : result.outlastsHorizon
                      ? `${HORIZON_YEARS}+ years`
                      : formatYearsMonths(result.monthsLasted)
                }
                sub={result.outlastsHorizon ? `${formatINRCompact(result.endingCorpus)} still left after ${HORIZON_YEARS} years` : "with withdrawals rising every year"}
              />
              <Stat label="Total withdrawn" value={formatINRCompact(result.totalWithdrawn)} sub={formatINR(result.totalWithdrawn)} />
              <Stat
                label="First-year withdrawal rate"
                value={firstYearRate === null ? "—" : `${firstYearRate.toFixed(1)}%`}
                sub="of the starting corpus"
                tone={firstYearRate !== null && firstYearRate > values.returnPct ? "bad" : "default"}
              />
            </div>
            {result.rows.length > 0 && (
              <Panel title="Balance over time">
                <LineChart
                  title="Corpus balance at the end of each year"
                  summary={
                    result.outlastsHorizon
                      ? `The corpus is still positive after ${HORIZON_YEARS} years.`
                      : `The corpus runs out after ${formatYearsMonths(result.monthsLasted)}.`
                  }
                  labels={result.rows.map((r) => `Y${r.year}`)}
                  lines={[
                    { series: SERIES.nominal, values: result.rows.map((r) => r.closing) },
                    { series: SERIES.today, values: result.rows.map((r) => r.closingToday) },
                  ]}
                />
              </Panel>
            )}
            <YearTable
              caption="Year-by-year drawdown"
              rows={result.rows}
              rowKey={(r) => r.year}
              columns={[
                { header: "Year", cell: (r) => String(r.year) },
                { header: "Opening", cell: (r) => formatINR(r.opening) },
                { header: "Monthly withdrawal", cell: (r) => formatINR(r.monthlyWithdrawal) },
                { header: "Withdrawn", cell: (r) => formatINR(r.withdrawn) },
                { header: "Growth", cell: (r) => formatINR(r.growth) },
                { header: "Closing", cell: (r) => formatINR(r.closing) },
                { header: "Closing, today's money", cell: (r) => formatINR(r.closingToday) },
              ]}
            />
          </>
        )
      }
    />
  );
}
