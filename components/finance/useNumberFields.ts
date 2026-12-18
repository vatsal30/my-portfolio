"use client";

import { useCallback, useMemo, useState } from "react";

export interface FieldSpec {
  /** Default value shown on first load. */
  defaultValue: number;
  min: number;
  max: number;
  /** Require a whole number. */
  integer?: boolean;
}

export type FieldSpecs<K extends string> = Record<K, FieldSpec>;

/**
 * Keeps raw input strings (so users can clear a box while typing) and exposes
 * parsed, validated numbers. `values` is null while any field is invalid.
 */
export function useNumberFields<K extends string>(specs: FieldSpecs<K>) {
  const keys = Object.keys(specs) as K[];
  const [raw, setRaw] = useState<Record<K, string>>(
    () => Object.fromEntries(keys.map((k) => [k, String(specs[k].defaultValue)])) as Record<K, string>,
  );

  const setField = useCallback((key: K, value: string) => {
    setRaw((prev) => ({ ...prev, [key]: value }));
  }, []);

  const reset = useCallback(() => {
    setRaw(Object.fromEntries(keys.map((k) => [k, String(specs[k].defaultValue)])) as Record<K, string>);
    // specs are static per calculator
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { values, errors } = useMemo(() => {
    const errs = {} as Record<K, string | undefined>;
    const vals = {} as Record<K, number>;
    for (const k of keys) {
      const spec = specs[k];
      const text = raw[k].trim();
      const n = Number(text);
      if (text === "" || !Number.isFinite(n)) {
        errs[k] = "Enter a number";
      } else if (n < spec.min || n > spec.max) {
        errs[k] = `Use a value from ${spec.min.toLocaleString("en-IN")} to ${spec.max.toLocaleString("en-IN")}`;
      } else if (spec.integer && !Number.isInteger(n)) {
        errs[k] = "Use a whole number";
      } else {
        vals[k] = n;
      }
    }
    const hasError = keys.some((k) => errs[k]);
    return { values: hasError ? null : vals, errors: errs };
    // keys/specs are static per calculator
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw]);

  return { raw, setField, values, errors, reset };
}
