"use client";

import { useMemo } from "react";
import { calculateBudget, DEFAULT_BUDGET_TARGETS } from "@/lib/finance/budget";
import { formatINR } from "@/lib/finance/format";
import { cn } from "@/lib/utils";
import { useNumberFields } from "../useNumberFields";
import { NumberField } from "../NumberField";
import { Panel, InvalidNotice } from "../Panel";
import { Stat } from "../Stat";
import { CalculatorGrid, ResetButton } from "../CalculatorGrid";

const BAR_CLASS = {
  needs: "bg-sky-500",
  wants: "bg-amber-500",
  savings: "bg-emerald-500",
} as const;

export function BudgetCalculator() {
  const { raw, setField, values, errors, reset } = useNumberFields({
    income: { defaultValue: 100000, min: 0, max: 1e11 },
    needs: { defaultValue: 50000, min: 0, max: 1e11 },
    wants: { defaultValue: 25000, min: 0, max: 1e11 },
    savings: { defaultValue: 25000, min: 0, max: 1e11 },
  });

  const result = useMemo(() => {
    if (!values) return null;
    return calculateBudget({ ...values, targets: DEFAULT_BUDGET_TARGETS });
  }, [values]);

  const scale = values ? Math.max(values.income, result?.allocated ?? 0) : 0;

  return (
    <CalculatorGrid
      announce={result && values && values.income > 0 ? `${result.checks.filter((c) => c.pass).length} of 3 checks pass` : undefined}
      inputs={
        <Panel title="Monthly money">
          <div className="space-y-5">
            <NumberField label="Take-home income" value={raw.income} onChange={(v) => setField("income", v)} min={0} max={1e11} step={1000} sliderMax={1000000} error={errors.income} />
            <NumberField label="Needs" value={raw.needs} onChange={(v) => setField("needs", v)} min={0} max={1e11} step={500} sliderMax={500000} hint="rent, EMIs, bills, groceries" error={errors.needs} />
            <NumberField label="Wants" value={raw.wants} onChange={(v) => setField("wants", v)} min={0} max={1e11} step={500} sliderMax={500000} hint="eating out, trips, shopping" error={errors.wants} />
            <NumberField label="Savings & investments" value={raw.savings} onChange={(v) => setField("savings", v)} min={0} max={1e11} step={500} sliderMax={500000} hint="SIPs, PF top-ups, FDs" error={errors.savings} />
          </div>
          <ResetButton onClick={reset} />
        </Panel>
      }
      results={
        !result || !values ? (
          <InvalidNotice />
        ) : values.income === 0 ? (
          <p className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700 p-6 text-sm text-zinc-600 dark:text-zinc-400">
            Add your monthly take-home income to see the split.
          </p>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              {result.checks.map((c) => (
                <Stat
                  key={c.key}
                  label={`${c.label} · ${c.rule === "max" ? "max" : "min"} ${c.targetPct}%`}
                  value={c.pct === null ? "—" : `${c.pct.toFixed(1)}%`}
                  sub={`${formatINR(c.amount)} · ${c.pass ? "On track" : c.rule === "max" ? "Above the limit" : "Below the target"}`}
                  tone={c.pass ? "good" : "bad"}
                />
              ))}
            </div>

            <Panel title="Where the money goes">
              <div
                className="flex h-5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"
                role="img"
                aria-label={result.checks.map((c) => `${c.label} ${c.pct?.toFixed(1)}%`).join(", ")}
              >
                {result.checks.map((c) => (
                  <div key={c.key} className={BAR_CLASS[c.key]} style={{ width: `${scale > 0 ? (c.amount / scale) * 100 : 0}%` }} />
                ))}
              </div>
              <ul className="mt-5 space-y-3 text-sm">
                {result.checks.map((c) => (
                  <li key={c.key} className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
                      <span className={cn("h-2.5 w-2.5 rounded-full", BAR_CLASS[c.key])} aria-hidden="true" />
                      {c.label}
                    </span>
                    <span className={cn("font-mono text-xs", c.pass ? "text-emerald-700 dark:text-emerald-400" : "text-red-700 dark:text-red-400")}>
                      {c.pass ? "✓ Pass" : "✗ Check"} · target {c.rule === "max" ? "≤" : "≥"} {c.targetPct}%
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-sm text-zinc-600 dark:text-zinc-400">
                {result.overAllocated
                  ? `You've planned ${formatINR(-result.unallocated)} more than you earn each month.`
                  : result.unallocated > 0
                    ? `${formatINR(result.unallocated)} a month isn't assigned yet. Putting it in savings is the easiest win.`
                    : "Every rupee has a job."}
              </p>
            </Panel>
          </>
        )
      }
    />
  );
}
