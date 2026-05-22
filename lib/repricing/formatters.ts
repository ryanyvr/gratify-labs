export function formatCurrency(value: number): string {
  const prefix = value < 0 ? "-$" : "$";
  return prefix + Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

export function formatCurrencyExact(value: number): string {
  const prefix = value < 0 ? "-$" : "$";
  return prefix + Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatBPS(value: number): string {
  return value.toFixed(1);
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

/** Returns GP semantic text color class: green if AT or ABOVE target, red if below */
export function bpsColor(bps: number, target: number = 65): string {
  if (bps >= target) return "text-gp-success-200";
  return "text-gp-error-100";
}

export function bpsBgColor(bps: number, target: number = 65): string {
  if (bps >= target) return "bg-gp-success-0 text-gp-success-200";
  return "bg-gp-error-0 text-gp-error-100";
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

/** GP chip class for status */
export function statusChipClass(status: string): string {
  if (status === "On Target") return "gp-chip gp-chip-green";
  if (status === "Below Target") return "gp-chip gp-chip-yellow";
  return "gp-chip gp-chip-red";
}
