import { careerData, careerStart, yearsOfExperience } from "@/content/career";

/** Shared, real content for the hero variants. Nothing here is invented. */
export const HERO = {
  name: "Vatsal Vora",
  role: "Senior Software Engineer",
  focus: "Backend, distributed systems & applied AI",
  place: "Pune, India",
  bio: [
    "I build products that don't just look good, but actually work when it matters.",
    "I'm the one you call for the \"impossible\" bugs.",
  ],
  links: {
    hire: "https://www.linkedin.com/in/vatsal30/",
    email: "mailto:vatsalds30@gmail.com",
    resume: "/resume.pdf",
  },
};

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

function parseMonth(s: string): { year: number; month: number } | null {
  const m = /([A-Za-z]+)\s+(\d{4})/.exec(s);
  if (!m) return null;
  const month = MONTHS.indexOf(m[1].toLowerCase()) + 1;
  return month > 0 ? { year: Number(m[2]), month } : null;
}

export interface Span {
  id: string;
  company: string;
  role: string;
  /** Fractional years, e.g. 2021.33 for May 2021. */
  start: number;
  end: number;
  ongoing: boolean;
  months: number;
  /** Facts from content/career.ts shown as events on the span. */
  events: string[];
}

/** Jobs from content/career.ts as time spans (education excluded). */
export function careerSpans(now = new Date()): Span[] {
  const nowFrac = now.getFullYear() + now.getMonth() / 12;
  return careerData
    .filter((c) => c.id !== "cspit")
    .map((c) => {
      const [a, b] = c.date.split(/\s+-\s+/);
      const s = parseMonth(a)!;
      const e = b && !/present/i.test(b) ? parseMonth(b) : null;
      const start = s.year + (s.month - 1) / 12;
      const end = e ? e.year + (e.month - 1) / 12 : nowFrac;
      return {
        id: c.id,
        company: c.company,
        role: c.role,
        start,
        end,
        ongoing: !e,
        months: Math.max(1, Math.round((end - start) * 12)),
        events: c.description,
      };
    })
    .sort((x, y) => x.start - y.start);
}

export const EXPERIENCE = { years: yearsOfExperience(), since: careerStart().year };
