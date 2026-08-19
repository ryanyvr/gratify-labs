import { BPS_PER_UNIT, DEFAULT_TARGET_BPS } from "./constants";

interface TargetRow {
  target_bps?: number | null;
}

interface FeeRow {
  volume: number;
  total_fees: number;
  monthly_fees: number;
}

interface MonthRow {
  month: string;
}

export function sumBy<T>(rows: readonly T[], select: (row: T) => number): number {
  return rows.reduce((total, row) => total + select(row), 0);
}

/** Basis points of `value` relative to `volume`; 0 when there is no volume. */
export function toBps(value: number, volume: number): number {
  return volume > 0 ? (value / volume) * BPS_PER_UNIT : 0;
}

/** All-in effective rate as a ratio (fees plus monthly fees over volume). */
export function effectiveRate(row: FeeRow): number {
  return row.volume > 0 ? (row.total_fees + row.monthly_fees) / row.volume : 0;
}

export function resolveTargetBps(row: TargetRow, fallback: number = DEFAULT_TARGET_BPS): number {
  return row.target_bps ?? fallback;
}

/** Signed distance between actual margin BPS and the row's target. */
export function bpsGap(actualBps: number, row: TargetRow, fallback?: number): number {
  return actualBps - resolveTargetBps(row, fallback);
}

export function sortByMonth<T extends MonthRow>(rows: readonly T[]): T[] {
  return [...rows].sort((a, b) => a.month.localeCompare(b.month));
}

/** Trailing window of months, newest last; `period` of 0 keeps every month. */
export function scopeToPeriod<T extends MonthRow>(rows: readonly T[], period: number): T[] {
  const sorted = sortByMonth(rows);
  return period === 0 ? sorted : sorted.slice(-period);
}

export function getInitials(name: string, maxLetters = 2): string {
  return name
    .split(" ")
    .map((word) => word[0])
    .filter(Boolean)
    .slice(0, maxLetters)
    .join("");
}
