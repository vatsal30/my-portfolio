import { VERDICTS, verdictFor, type VerdictKey } from "./verdict";
import type { Title } from "./types";

/** Attach his score and list status to each title from a public list. */
export function withMine(items: Title[], mine: Map<number, Title>): Title[] {
  return items.map((t) => {
    const m = mine.get(t.id);
    return m ? { ...t, mine: m.mine, ratedAt: m.ratedAt, status: m.status } : t;
  });
}

/** How many of his rated titles fall in each verdict. */
export function summarize(rated: Title[]): { key: VerdictKey; label: string; count: number }[] {
  return VERDICTS.map((v) => ({ key: v.key, label: v.label, count: rated.filter((t) => verdictFor(t.mine)?.key === v.key).length }));
}

/** Rows for the CSV export, header first. */
export function toCsv(rows: Title[]): string {
  const esc = (v: unknown) => {
    let s = v == null ? "" : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // keep spreadsheets from running a title as a formula
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const header = ["kind", "id", "title", "year", "my_score", "verdict", "community_score", "rated_at", "url"];
  const lines = rows.map((t) => [t.kind, t.id, t.title, t.year, t.mine, verdictFor(t.mine)?.label, t.community, t.ratedAt, t.url].map(esc).join(","));
  return [header.join(","), ...lines].join("\n") + "\n";
}
