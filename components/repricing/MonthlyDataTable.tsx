"use client";

import { useMemo, useState } from "react";

import { formatBPS, formatCurrency, formatCurrencyExact, formatEffRate, formatNumber } from "@/lib/repricing/formatters";
import { effectiveRate, sortByMonth, toBps } from "@/lib/repricing/metrics";
import type { MonthlySummary } from "@/lib/repricing/types";

interface MonthlyDataTableProps {
  data: MonthlySummary[];
}

export function MonthlyDataTable({ data }: MonthlyDataTableProps) {
  const [isOpen, setIsOpen] = useState(false);

  const rows = useMemo(
    () =>
      sortByMonth(data).map((row) => ({
        ...row,
        effRate: effectiveRate(row),
        nrBps: toBps(row.net_revenue, row.volume),
        mkBps: toBps(row.markup, row.volume),
      })),
    [data],
  );

  const headers = ["Month","Txns","Volume","Total Fees","IC","Monthly","Network","Net Rev","EBITDA","Eff Rate","NR BPS","Margin BPS"];

  return (
    <div className="rounded-xl border border-border bg-white">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <span className="text-[14px] font-semibold text-gp-fg-1">Underlying data</span>
        <button
          type="button"
          onClick={() => setIsOpen((p) => !p)}
          className="inline-flex h-8 items-center rounded-md border border-border bg-white px-3 text-[12px] font-semibold text-gp-fg-1 hover:border-gp-fg-1"
        >
          Show / hide
        </button>
      </div>
      {isOpen && (
        <div className="max-h-[400px] overflow-auto p-5">
          <table className="w-full border-collapse text-[12px]">
            <thead>
              <tr>
                {headers.map((h) => (
                  <th
                    key={h}
                    className="sticky top-0 border-b border-border bg-gp-greyscale-25 px-2.5 py-2 text-center text-[11px] font-semibold text-gp-fg-3 first:text-left"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.month}>
                  <td className="border-b border-gp-divider px-2.5 py-2 font-semibold text-gp-fg-1">{r.month}</td>
                  <td className="border-b border-gp-divider px-2.5 py-2 text-right tabular-nums">{formatNumber(r.txn_count)}</td>
                  <td className="border-b border-gp-divider px-2.5 py-2 text-right tabular-nums">{formatCurrency(r.volume)}</td>
                  <td className="border-b border-gp-divider px-2.5 py-2 text-right tabular-nums">{formatCurrencyExact(r.total_fees)}</td>
                  <td className="border-b border-gp-divider px-2.5 py-2 text-right tabular-nums">{formatCurrencyExact(r.interchange)}</td>
                  <td className="border-b border-gp-divider px-2.5 py-2 text-right tabular-nums">{formatCurrencyExact(r.monthly_fees)}</td>
                  <td className="border-b border-gp-divider px-2.5 py-2 text-right tabular-nums">{formatCurrencyExact(r.network_costs)}</td>
                  <td className="border-b border-gp-divider px-2.5 py-2 text-right tabular-nums">{formatCurrencyExact(r.net_revenue)}</td>
                  <td className="border-b border-gp-divider px-2.5 py-2 text-right tabular-nums">{formatCurrencyExact(r.net_revenue)}</td>
                  <td className="border-b border-gp-divider px-2.5 py-2 text-right tabular-nums">{formatEffRate(r.effRate)}</td>
                  <td className="border-b border-gp-divider px-2.5 py-2 text-right tabular-nums">{formatBPS(r.nrBps)}</td>
                  <td className="border-b border-gp-divider px-2.5 py-2 text-right tabular-nums">{formatBPS(r.mkBps)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
