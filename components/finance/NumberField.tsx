"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";
import { formatINRCompact, formatNumberIN } from "@/lib/finance/format";

interface NumberFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** "inr" shows ₹ and a grouped hint (1,00,000 · ₹1 L); "pct" shows %; "years" shows yrs. */
  unit?: "inr" | "pct" | "years" | "months" | "age" | "times";
  min: number;
  max: number;
  step?: number;
  /** Range for the slider (defaults to min…max). Typed values can go beyond it. */
  sliderMax?: number;
  hint?: string;
  error?: string;
}

const unitSuffix: Record<NonNullable<NumberFieldProps["unit"]>, string> = {
  inr: "",
  pct: "%",
  years: "yrs",
  months: "mo",
  age: "yrs",
  times: "×",
};

export function NumberField({
  label,
  value,
  onChange,
  unit = "inr",
  min,
  max,
  step = 1,
  sliderMax,
  hint,
  error,
}: NumberFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const n = Number(value);
  const valid = value.trim() !== "" && Number.isFinite(n);
  const sMax = sliderMax ?? max;
  const sliderValue = valid ? Math.min(Math.max(n, min), sMax) : min;

  const groupedHint =
    unit === "inr" && valid && Math.abs(n) >= 1000
      ? `₹${formatNumberIN(n)}${Math.abs(n) >= 1e5 ? ` · ${formatINRCompact(n)}` : ""}`
      : null;

  const describedBy = [error ? errorId : null, hint || groupedHint ? hintId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-xs font-mono uppercase tracking-widest text-zinc-600 dark:text-zinc-400">
          {label}
        </label>
        {(hint || groupedHint) && (
          <span id={hintId} className="text-xs font-mono text-zinc-500 dark:text-zinc-400 text-right">
            {groupedHint ?? hint}
          </span>
        )}
      </div>
      <div
        className={cn(
          "flex items-center rounded-xl border bg-white dark:bg-zinc-900 px-3 transition-colors focus-within:ring-2 focus-within:ring-purple-500/60",
          error ? "border-red-400 dark:border-red-500/70" : "border-zinc-200 dark:border-zinc-800",
        )}
      >
        {unit === "inr" && <span className="text-zinc-500 dark:text-zinc-400 pr-1" aria-hidden="true">₹</span>}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="w-full bg-transparent py-2.5 text-base font-semibold text-zinc-900 dark:text-zinc-100 tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        {unitSuffix[unit] && <span className="text-sm text-zinc-500 dark:text-zinc-400 pl-1" aria-hidden="true">{unitSuffix[unit]}</span>}
      </div>
      <input
        type="range"
        min={min}
        max={sMax}
        step={step}
        value={sliderValue}
        onChange={(e) => onChange(e.target.value)}
        // The number box above is the accessible control; the slider is a mouse/touch shortcut.
        aria-hidden="true"
        tabIndex={-1}
        className="w-full accent-purple-600 h-1.5 cursor-pointer"
      />
      {error && (
        <p id={errorId} className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
