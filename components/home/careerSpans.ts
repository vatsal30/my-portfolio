import { careerData } from "@/content/career";

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

function parseMonth(s: string): { year: number; month: number } | null {
  const m = /([A-Za-z]+)\s+(\d{4})/.exec(s);
  if (!m) return null;
  const month = MONTHS.indexOf(m[1].toLowerCase()) + 1;
  return month > 0 ? { year: Number(m[2]), month } : null;
}

export interface CareerSpan {
  id: string;
  company: string;
  role: string;
  months: number;
}

/** Jobs from content/career.ts with their length in months, oldest first (education excluded). */
export function careerSpans(now = new Date()): CareerSpan[] {
  const nowIndex = now.getFullYear() * 12 + now.getMonth();
  return careerData
    .filter((c) => c.id !== "cspit")
    .flatMap((c) => {
      const [a, b] = c.date.split(/\s+-\s+/);
      const s = parseMonth(a);
      if (!s) return [];
      const e = b && !/present/i.test(b) ? parseMonth(b) : null;
      const startIndex = s.year * 12 + (s.month - 1);
      const endIndex = e ? e.year * 12 + (e.month - 1) : nowIndex;
      return [{ id: c.id, company: c.company, role: c.role, start: startIndex, months: Math.max(1, endIndex - startIndex) }];
    })
    .sort((x, y) => x.start - y.start)
    .map(({ id, company, role, months }) => ({ id, company, role, months }));
}

/** Track-time style length: 3 years 11 months → "3:11". */
export function trackLength(months: number): string {
  return `${Math.floor(months / 12)}:${String(months % 12).padStart(2, "0")}`;
}
