"use client";

import { useMemo } from "react";
import { calculateCorpusByAge } from "@/lib/finance/corpusByAge";
import { formatINR, formatINRCompact } from "@/lib/finance/format";
import { useNumberFields } from "../useNumberFields";
import { NumberField } from "../NumberField";
import { Panel, InvalidNotice } from "../Panel";
import { Stat } from "../Stat";
import { LineChart, SERIES } from "../charts";
import { YearTable } from "../YearTable";
import { CalculatorGrid, ResetButton } from "../CalculatorGrid";

export function CorpusByAgeCalculator() {
  const { raw, setField, values, errors, reset } = useNumberFields({
    age: { defaultValue: 30, min: 0, max: 100, integer: true },
    targetAge: { defaultValue: 60, min: 1, max: 110, integer: true },
    corpus: { defaultValue: 1000000, min: 0, max: 1e13 },
    monthly: { defaultValue: 25000, min: 0, max: 1e10 },
    returnPct: { defaultValue: 11, min: 0, max: 50 },
    stepUp: { defaultValue: 5, min: 0, max: 50 },
    inflation: { defaultValue: 6, min: 0, max: 20 },
  });

  const ageError = values && values.targetAge <= values.age ? "Pick an age later than your current age." : undefined;

  const result = useMemo(() => {
    if (!values || values.targetAge <= values.age) return null;
    return calculateCorpusByAge({
      currentAge: values.age,
      targetAge: values.targetAge,
      currentCorpus: values.corpus,
      monthlyInvestment: values.monthly,
      annualReturnPct: values.returnPct,
      annualStepUpPct: values.stepUp,
      inflationPct: values.inflation,
    });
  }, [values]);

  return (
    <CalculatorGrid
      announce={result && values ? `Corpus at ${values.targetAge}: ${formatINRCompact(result.finalCorpus)}` : undefined}
      inputs={
        <Panel title="Inputs">
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <NumberField label="Your age" unit="age" value={raw.age} onChange={(v) => setField("age", v)} min={0} max={100} sliderMax={70} error={errors.age} />
              <NumberField label="Project to age" unit="age" value={raw.targetAge} onChange={(v) => setField("targetAge", v)} min={1} max={110} sliderMax={80} error={errors.targetAge ?? ageError} />
            </div>
            <NumberField label="Corpus today" value={raw.corpus} onChange={(v) => setField("corpus", v)} min={0} max={1e13} step={10000} sliderMax={50000000} error={errors.corpus} />
            <NumberField label="Monthly investment" value={raw.monthly} onChange={(v) => setField("monthly", v)} min={0} max={1e10} step={500} sliderMax={300000} error={errors.monthly} />
            <NumberField label="Expected return" unit="pct" value={raw.returnPct} onChange={(v) => setField("returnPct", v)} min={0} max={50} step={0.1} sliderMax={30} hint="per year" error={errors.returnPct} />
            <NumberField label="Annual step-up" unit="pct" value={raw.stepUp} onChange={(v) => setField("stepUp", v)} min={0} max={50} step={0.5} sliderMax={25} hint="raise the SIP yearly" error={errors.stepUp} />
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
              <Stat emphasis label={`Corpus at ${values.targetAge}`} value={formatINRCompact(result.finalCorpus)} sub={`${formatINRCompact(result.finalCorpusToday)} in today's money`} />
              <Stat label="Total you put in" value={formatINRCompact(result.totalInvested)} sub="including today's corpus" />
              <Stat label="Growth" value={formatINRCompact(result.finalCorpus - result.totalInvested)} sub={formatINR(result.finalCorpus - result.totalInvested)} />
            </div>
            <Panel title="Milestones">
              <ul className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                {result.milestones.map((m) => (
                  <li key={m.age} className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-3">
                    <p className="text-[11px] font-mono uppercase tracking-widest text-zinc-500 dark:text-zinc-400">Age {m.age}</p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-zinc-900 dark:text-zinc-100">{formatINRCompact(m.corpus)}</p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">{formatINRCompact(m.corpusToday)} today</p>
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel title="Corpus by age">
              <LineChart
                title="Projected corpus at each age"
                summary={`From ${formatINRCompact(values.corpus)} at ${values.age} to ${formatINRCompact(result.finalCorpus)} at ${values.targetAge}.`}
                labels={result.rows.map((r) => String(r.age))}
                lines={[
                  { series: SERIES.nominal, values: result.rows.map((r) => r.corpus) },
                  { series: SERIES.today, values: result.rows.map((r) => r.corpusToday) },
                ]}
              />
            </Panel>
            <YearTable
              caption="Age-by-age projection"
              rows={result.rows}
              rowKey={(r) => r.age}
              highlight={(r) => r.isMilestone}
              columns={[
                { header: "Age", cell: (r) => String(r.age) },
                { header: "Put in so far", cell: (r) => formatINR(r.invested) },
                { header: "Corpus", cell: (r) => formatINR(r.corpus) },
                { header: "Today's money", cell: (r) => formatINR(r.corpusToday) },
              ]}
            />
          </>
        )
      }
    />
  );
}
