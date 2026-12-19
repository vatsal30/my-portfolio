"use client";

import { useId, useMemo, useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { calculateXirr, dayNumber } from "@/lib/finance/xirr";
import { formatINR, formatINRCompact, formatNumberIN, formatPct, formatYearsMonths } from "@/lib/finance/format";
import { cn } from "@/lib/utils";
import { Panel, InvalidNotice } from "../Panel";
import { Stat } from "../Stat";
import { CalculatorGrid, ResetButton } from "../CalculatorGrid";

type Kind = "in" | "out";
interface Row {
  id: number;
  date: string;
  amount: string;
  kind: Kind;
}

const MAX_ROWS = 200;

// A worked example with fixed dates, so the server and the browser render the same thing.
const DEFAULT_ROWS: Omit<Row, "id">[] = [
  { date: "2023-01-10", amount: "100000", kind: "in" },
  { date: "2023-07-10", amount: "50000", kind: "in" },
  { date: "2024-04-10", amount: "50000", kind: "in" },
  { date: "2025-01-10", amount: "25000", kind: "out" },
  { date: "2026-12-01", amount: "235000", kind: "out" },
];

const withIds = (rows: Omit<Row, "id">[]) => rows.map((r, i) => ({ ...r, id: i + 1 }));

function rowError(row: Row): { date?: string; amount?: string } {
  const errs: { date?: string; amount?: string } = {};
  if (!Number.isFinite(dayNumber(row.date))) errs.date = "Pick a date";
  const n = Number(row.amount);
  if (row.amount.trim() === "" || !Number.isFinite(n)) errs.amount = "Enter an amount";
  else if (n <= 0) errs.amount = "Use an amount above 0";
  else if (n > 1e12) errs.amount = "That's too large";
  return errs;
}

const fieldClass =
  "w-full rounded-xl border bg-white dark:bg-zinc-900 px-3 py-2.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums outline-none focus:ring-2 focus:ring-purple-500/60 [color-scheme:light] dark:[color-scheme:dark]";

export function XirrCalculator() {
  const uid = useId();
  const [rows, setRows] = useState<Row[]>(() => withIds(DEFAULT_ROWS));
  const nextId = useRef(DEFAULT_ROWS.length + 1);

  const update = (id: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const remove = (id: number) => setRows((rs) => (rs.length > 1 ? rs.filter((r) => r.id !== id) : rs));
  const add = () =>
    setRows((rs) => {
      if (rs.length >= MAX_ROWS) return rs;
      const last = rs[rs.length - 1];
      return [...rs, { id: nextId.current++, date: last?.date ?? "", amount: "", kind: "in" }];
    });
  const reset = () => {
    nextId.current = DEFAULT_ROWS.length + 1;
    setRows(withIds(DEFAULT_ROWS));
  };

  const errors = rows.map(rowError);
  const valid = errors.every((e) => !e.date && !e.amount);

  const result = useMemo(() => {
    if (!valid) return null;
    return calculateXirr(rows.map((r) => ({ date: r.date, amount: (r.kind === "in" ? -1 : 1) * Number(r.amount) })));
  }, [rows, valid]);

  const sorted = useMemo(
    () => [...rows].filter((_, i) => !errors[i].date).sort((a, b) => dayNumber(a.date) - dayNumber(b.date)),
    // errors is derived from rows
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows],
  );

  return (
    <CalculatorGrid
      announce={result?.ratePct != null ? `XIRR ${formatPct(result.ratePct)} a year` : undefined}
      inputs={
        <Panel title="Cash flows">
          <p className="-mt-2 mb-5 text-sm text-zinc-600 dark:text-zinc-400">
            One row per investment or withdrawal. Add today&apos;s value of what you still hold as a final
            <span className="font-medium text-zinc-800 dark:text-zinc-200"> Withdrawn</span> row dated today.
          </p>
          <ol className="space-y-4">
            {rows.map((row, i) => {
              const e = errors[i];
              const base = `${uid}-${row.id}`;
              return (
                <li key={row.id} className="rounded-2xl border border-zinc-200 dark:border-zinc-800 p-3">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <fieldset className="flex rounded-lg bg-zinc-100 dark:bg-zinc-800 p-0.5 text-xs font-semibold">
                      <legend className="sr-only">Row {i + 1} type</legend>
                      {(["in", "out"] as const).map((k) => (
                        <label
                          key={k}
                          className={cn(
                            "cursor-pointer rounded-md px-2.5 py-1 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-purple-500",
                            row.kind === k
                              ? k === "in"
                                ? "bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-sm"
                                : "bg-white dark:bg-zinc-950 text-emerald-700 dark:text-emerald-400 shadow-sm"
                              : "text-zinc-600 dark:text-zinc-400",
                          )}
                        >
                          <input
                            type="radio"
                            name={`${base}-kind`}
                            value={k}
                            checked={row.kind === k}
                            onChange={() => update(row.id, { kind: k })}
                            className="sr-only"
                          />
                          {k === "in" ? "Invested" : "Withdrawn"}
                        </label>
                      ))}
                    </fieldset>
                    <button
                      type="button"
                      onClick={() => remove(row.id)}
                      disabled={rows.length === 1}
                      aria-label={`Remove row ${i + 1}`}
                      className="rounded-lg p-1.5 text-zinc-500 hover:text-red-700 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-500/10 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2">
                    <div>
                      <label htmlFor={`${base}-date`} className="sr-only">Row {i + 1} date</label>
                      <input
                        id={`${base}-date`}
                        type="date"
                        value={row.date}
                        onChange={(ev) => update(row.id, { date: ev.target.value })}
                        aria-invalid={e.date ? true : undefined}
                        aria-describedby={e.date ? `${base}-date-err` : undefined}
                        className={cn(fieldClass, e.date ? "border-red-400 dark:border-red-500/70" : "border-zinc-200 dark:border-zinc-800")}
                      />
                      {e.date && <p id={`${base}-date-err`} className="mt-1 text-xs text-red-600 dark:text-red-400">{e.date}</p>}
                    </div>
                    <div>
                      <label htmlFor={`${base}-amount`} className="sr-only">Row {i + 1} amount in rupees</label>
                      <div className={cn("flex items-center rounded-xl border bg-white dark:bg-zinc-900 px-3 focus-within:ring-2 focus-within:ring-purple-500/60", e.amount ? "border-red-400 dark:border-red-500/70" : "border-zinc-200 dark:border-zinc-800")}>
                        <span className="text-zinc-500 dark:text-zinc-400 pr-1" aria-hidden="true">₹</span>
                        <input
                          id={`${base}-amount`}
                          type="number"
                          inputMode="decimal"
                          min={0}
                          step={1000}
                          value={row.amount}
                          onChange={(ev) => update(row.id, { amount: ev.target.value })}
                          aria-invalid={e.amount ? true : undefined}
                          aria-describedby={e.amount ? `${base}-amount-err` : undefined}
                          className="w-full bg-transparent py-2.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                        />
                      </div>
                      {e.amount && <p id={`${base}-amount-err`} className="mt-1 text-xs text-red-600 dark:text-red-400">{e.amount}</p>}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
          <button
            type="button"
            onClick={add}
            disabled={rows.length >= MAX_ROWS}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 py-2.5 text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:border-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition-colors disabled:opacity-40"
          >
            <Plus size={15} aria-hidden="true" /> Add a row
          </button>
          <ResetButton onClick={reset} />
        </Panel>
      }
      results={
        !result ? (
          <InvalidNotice />
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Stat
                emphasis
                label="XIRR (a year)"
                value={result.ratePct === null ? "—" : formatPct(result.ratePct, 2)}
                sub={
                  result.reason === "need-both-signs"
                    ? "Add at least one Invested and one Withdrawn row"
                    : result.reason === "no-solution"
                      ? "These cash flows have no single annual rate"
                      : `over ${formatYearsMonths(result.days / (365 / 12))}`
                }
                tone={result.ratePct !== null && result.ratePct < 0 ? "bad" : "default"}
              />
              <Stat
                label="Absolute return"
                value={result.absoluteReturnPct === null ? "—" : formatPct(result.absoluteReturnPct, 1)}
                sub="not annualised"
                tone={result.gain < 0 ? "bad" : "default"}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat label="Total invested" value={formatINRCompact(result.invested)} sub={formatINR(result.invested)} />
              <Stat label="Withdrawn + value now" value={formatINRCompact(result.received)} sub={formatINR(result.received)} />
              <Stat label={result.gain < 0 ? "Loss" : "Gain"} value={formatINRCompact(Math.abs(result.gain))} tone={result.gain < 0 ? "bad" : "good"} />
            </div>
            <Panel title="Cash flows by date">
              <div className="overflow-x-auto">
                <table className="w-full text-sm tabular-nums">
                  <caption className="sr-only">Cash flows sorted by date</caption>
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                      <th scope="col" className="py-2 pr-4 font-semibold">Date</th>
                      <th scope="col" className="py-2 pr-4 font-semibold">Type</th>
                      <th scope="col" className="py-2 text-right font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sorted.map((r) => (
                      <tr key={r.id} className="border-t border-zinc-100 dark:border-zinc-800">
                        <td className="py-2 pr-4 text-zinc-800 dark:text-zinc-200">
                          {new Date(`${r.date}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}
                        </td>
                        <td className="py-2 pr-4 text-zinc-600 dark:text-zinc-400">{r.kind === "in" ? "Invested" : "Withdrawn"}</td>
                        <td className={cn("py-2 text-right font-medium", r.kind === "in" ? "text-zinc-900 dark:text-zinc-100" : "text-emerald-700 dark:text-emerald-400")}>
                          {r.kind === "in" ? "−" : "+"}₹{formatNumberIN(Number(r.amount) || 0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          </>
        )
      }
    />
  );
}
