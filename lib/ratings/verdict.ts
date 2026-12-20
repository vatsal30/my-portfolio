/**
 * Moctale-style verdicts for a 1–10 score. Shared by the server and the client.
 * 1–4 Skip · 5–6 Timepass · 7–8 Go For It · 9–10 Perfection.
 */
export type VerdictKey = "skip" | "timepass" | "goforit" | "perfection";

export interface Verdict {
  key: VerdictKey;
  label: string;
  /** Scores in this band, lowest first. */
  scores: number[];
}

export const VERDICTS: Verdict[] = [
  { key: "skip", label: "Skip", scores: [1, 2, 3, 4] },
  { key: "timepass", label: "Timepass", scores: [5, 6] },
  { key: "goforit", label: "Go For It", scores: [7, 8] },
  { key: "perfection", label: "Perfection", scores: [9, 10] },
];

/** Verdict for a score on a 10-point scale. Decimals fall into the band of their whole number (6.9 → Timepass). */
export function verdictFor(score: number | null | undefined): Verdict | undefined {
  if (score == null || !Number.isFinite(score) || score <= 0) return undefined;
  const whole = Math.min(10, Math.max(1, Math.floor(score)));
  return VERDICTS.find((v) => v.scores.includes(whole));
}

/** A whole score from 1 to 10, or null for anything else. */
export function parseScore(value: unknown): number | null {
  const n = typeof value === "string" ? Number(value) : value;
  return typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 10 ? n : null;
}
