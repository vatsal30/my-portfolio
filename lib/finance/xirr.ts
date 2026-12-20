/**
 * XIRR: the annual return that makes the present value of dated cash flows zero,
 * the same definition as the spreadsheet XIRR():
 *
 *   Σ amountₖ ÷ (1 + r)^((dateₖ − date₀) ÷ 365) = 0
 *
 * Money you put in is negative, money you got back (and today's value) is positive.
 */

export interface CashFlow {
  /** ISO date, YYYY-MM-DD. */
  date: string;
  /** Negative = invested, positive = withdrawn or current value. */
  amount: number;
}

export interface XirrResult {
  /** Annualised return in percent, e.g. 12.5. Null when there is no answer (see `reason`). */
  ratePct: number | null;
  reason?: "need-both-signs" | "no-solution";
  invested: number;
  received: number;
  gain: number;
  /** gain ÷ invested × 100, not annualised. */
  absoluteReturnPct: number | null;
  /** Days from the first to the last cash flow. */
  days: number;
}

const DAY_MS = 86_400_000;

/** Days since the Unix epoch for an ISO date, in UTC so time zones and DST never shift it. */
export function dayNumber(iso: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return NaN;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const t = Date.UTC(y, mo - 1, d);
  const back = new Date(t);
  // Reject dates like 2025-02-30 that Date.UTC would silently roll over.
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return NaN;
  return t / DAY_MS;
}

function npv(rate: number, flows: { t: number; amount: number }[]): number {
  let sum = 0;
  for (const f of flows) sum += f.amount / Math.pow(1 + rate, f.t);
  return sum;
}

function dNpv(rate: number, flows: { t: number; amount: number }[]): number {
  let sum = 0;
  for (const f of flows) sum -= (f.t * f.amount) / Math.pow(1 + rate, f.t + 1);
  return sum;
}

/** Solve for r: Newton's method first, then a bracketed bisection if Newton wanders off. */
function solve(flows: { t: number; amount: number }[]): number | null {
  const MIN = -0.999999;
  let r = 0.1;
  for (let k = 0; k < 50; k++) {
    const f = npv(r, flows);
    const df = dNpv(r, flows);
    if (!Number.isFinite(f) || !Number.isFinite(df) || df === 0) break;
    const next = r - f / df;
    if (!Number.isFinite(next) || next <= MIN) break;
    if (Math.abs(next - r) < 1e-12) return next;
    r = next;
  }

  // Bisection: scan for a sign change on a log-spaced grid, then narrow it down.
  const grid = [MIN, -0.99, -0.9, -0.5, -0.2, 0, 0.1, 0.25, 0.5, 1, 2, 5, 10, 100, 1000, 1e4];
  for (let k = 0; k < grid.length - 1; k++) {
    let lo = grid[k];
    let hi = grid[k + 1];
    let flo = npv(lo, flows);
    const fhi = npv(hi, flows);
    if (!Number.isFinite(flo) || !Number.isFinite(fhi) || Math.sign(flo) === Math.sign(fhi)) continue;
    for (let it = 0; it < 200; it++) {
      const mid = (lo + hi) / 2;
      const fm = npv(mid, flows);
      if (Math.sign(fm) === Math.sign(flo)) {
        lo = mid;
        flo = fm;
      } else {
        hi = mid;
      }
      if (hi - lo < 1e-12) break;
    }
    return (lo + hi) / 2;
  }
  return null;
}

export function calculateXirr(cashFlows: CashFlow[]): XirrResult {
  const valid = cashFlows
    .map((c) => ({ day: dayNumber(c.date), amount: c.amount }))
    .filter((c) => Number.isFinite(c.day) && Number.isFinite(c.amount) && c.amount !== 0);
  if (valid.length !== cashFlows.filter((c) => c.amount !== 0).length) {
    throw new RangeError("Every cash flow needs a valid YYYY-MM-DD date and a finite amount");
  }

  const invested = valid.filter((c) => c.amount < 0).reduce((a, c) => a - c.amount, 0);
  const received = valid.filter((c) => c.amount > 0).reduce((a, c) => a + c.amount, 0);
  const gain = received - invested;
  const absoluteReturnPct = invested > 0 ? (gain / invested) * 100 : null;
  const first = Math.min(...valid.map((c) => c.day));
  const last = Math.max(...valid.map((c) => c.day));
  const days = valid.length ? last - first : 0;
  const base = { invested, received, gain, absoluteReturnPct, days };

  if (invested === 0 || received === 0) return { ...base, ratePct: null, reason: "need-both-signs" };

  const flows = valid.map((c) => ({ t: (c.day - first) / 365, amount: c.amount }));
  const rate = solve(flows);
  if (rate === null || !Number.isFinite(rate)) return { ...base, ratePct: null, reason: "no-solution" };
  return { ...base, ratePct: rate * 100 };
}
