const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

const LAKH = 1e5;
const CRORE = 1e7;

/** ₹ with Indian digit grouping, no decimals: 2323391 → "₹23,23,391". */
export function formatINR(value: number): string {
  if (!Number.isFinite(value)) return "—";
  // Avoid "-₹0" for tiny negative rounding noise.
  const v = Math.abs(value) < 0.5 ? 0 : value;
  return inrFormatter.format(v);
}

/** Short form for headlines: 2323391 → "₹23.23 L", 15000000 → "₹1.5 Cr". */
export function formatINRCompact(value: number): string {
  if (!Number.isFinite(value)) return "—";
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  const round2 = (n: number) => Math.round(n * 100) / 100;
  // Pick the unit after rounding, so 99,99,999 shows as "₹1 Cr", not "₹100 L".
  if (round2(abs / LAKH) >= 100) return `${sign}₹${numberFormatter.format(round2(abs / CRORE))} Cr`;
  if (abs >= LAKH) return `${sign}₹${numberFormatter.format(round2(abs / LAKH))} L`;
  return formatINR(value);
}

/** Plain number with Indian grouping: 100000 → "1,00,000". */
export function formatNumberIN(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return numberFormatter.format(value);
}

/** 12.345 → "12.3%". */
export function formatPct(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return "—";
  return `${value.toFixed(digits)}%`;
}

/** 16.6667 → "16 years 8 months". */
export function formatYearsMonths(totalMonths: number): string {
  if (!Number.isFinite(totalMonths)) return "—";
  const whole = Math.floor(totalMonths + 1e-9);
  const years = Math.floor(whole / 12);
  const months = whole % 12;
  const y = `${years} ${years === 1 ? "year" : "years"}`;
  if (months === 0) return y;
  return `${y} ${months} ${months === 1 ? "month" : "months"}`;
}
