import { PORTFOLIO_TARGET_BPS } from "./constants";

const MONTH_ABBREVIATIONS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatSignedCurrency(value: number, fractionDigits: number): string {
  const prefix = value < 0 ? "-$" : "$";
  return (
    prefix +
    Math.abs(value).toLocaleString("en-US", {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    })
  );
}

export function formatCurrency(value: number): string {
  return formatSignedCurrency(value, 0);
}

export function formatCurrencyExact(value: number): string {
  return formatSignedCurrency(value, 2);
}

export function formatBPS(value: number): string {
  return value.toFixed(1);
}

/** Signed BPS, e.g. `+12.0` / `-4.5` — used for gaps against target. */
export function formatSignedBPS(value: number): string {
  return `${value >= 0 ? "+" : ""}${formatBPS(value)}`;
}

export function formatPercent(value: number): string {
  return `${(value * 100).toFixed(2)}%`;
}

export function formatEffRate(rate: number): string {
  return `${(rate * 100).toFixed(3)}%`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

/** Turns a `YYYY-MM` month key into a chart label such as `Mar '25`. */
export function formatMonthLabel(month: string): string {
  const [year, monthNumber] = month.split("-");
  const abbreviation = MONTH_ABBREVIATIONS[parseInt(monthNumber ?? "", 10) - 1];
  if (!year || !abbreviation) return month;
  return `${abbreviation} '${year.slice(2)}`;
}

/** Returns GP semantic text color class: green if AT or ABOVE target, red if below */
export function bpsColor(bps: number, target: number = PORTFOLIO_TARGET_BPS): string {
  if (bps >= target) return "text-gp-success-200";
  return "text-gp-error-100";
}

export function bpsBgColor(bps: number, target: number = PORTFOLIO_TARGET_BPS): string {
  if (bps >= target) return "bg-gp-success-0 text-gp-success-200";
  return "bg-gp-error-0 text-gp-error-100";
}

/** Green for zero or positive amounts, red for negative. */
export function signColor(value: number): string {
  return value >= 0 ? "text-gp-success-200" : "text-gp-error-100";
}

/** Gap color: green if positive/zero, amber if close, red if far below */
export function gapColor(gap: number): string {
  if (gap >= 0) return "text-gp-success-200";
  if (gap > -50) return "text-gp-warning-200";
  return "text-gp-error-100";
}

/** Status from gap value */
export function gapStatus(gap: number): "On Target" | "Below Target" | "Critical" {
  if (gap >= 0) return "On Target";
  if (gap > -50) return "Below Target";
  return "Critical";
}

/** GP chip class for status; `size` renders the larger chip used on detail heroes. */
export function statusChipClass(status: string, size?: "lg"): string {
  const base = size === "lg" ? "gp-chip lg" : "gp-chip";
  if (status === "On Target") return `${base} gp-chip-green`;
  if (status === "Below Target") return `${base} gp-chip-yellow`;
  return `${base} gp-chip-red`;
}
