"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { formatBPS, formatCurrency, formatCurrencyExact, gapColor, gapStatus } from "@/lib/repricing/formatters";
import { cn } from "@/lib/utils";
import type { PortfolioMerchant } from "@/lib/repricing/types";

interface MerchantTableProps {
  data: PortfolioMerchant[];
  embedded?: boolean;
}

type SortCol = "name" | "partner" | "volume" | "markup_bps" | "net_rev" | "target" | "gap" | "status";

function getTargetBps(row: PortfolioMerchant): number {
  return row.target_bps ?? 62;
}
function getGap(row: PortfolioMerchant): number {
  return row.markup_bps - getTargetBps(row);
}

export function MerchantTable({ data, embedded }: MerchantTableProps) {
  const router = useRouter();
  const [sortCol, setSortCol] = useState<SortCol>("gap");
  const [sortDir, setSortDir] = useState<1 | -1>(1);

  const sorted = useMemo(() => {
    return [...data].sort((a, b) => {
      let va: string | number, vb: string | number;
      switch (sortCol) {
        case "name": va = a.merchant_name; vb = b.merchant_name; break;
        case "partner": va = a.partner_name; vb = b.partner_name; break;
        case "volume": va = a.volume; vb = b.volume; break;
        case "markup_bps": va = a.markup_bps; vb = b.markup_bps; break;
        case "net_rev": va = a.net_revenue; vb = b.net_revenue; break;
        case "target": va = getTargetBps(a); vb = getTargetBps(b); break;
        case "gap": va = getGap(a); vb = getGap(b); break;
        case "status": va = gapStatus(getGap(a)); vb = gapStatus(getGap(b)); break;
        default: va = 0; vb = 0;
      }
      const cmp = typeof va === "string" ? va.localeCompare(vb as string) : (va as number) - (vb as number);
      return cmp * sortDir;
    });
  }, [data, sortCol, sortDir]);

  function handleSort(col: SortCol) {
    if (sortCol === col) setSortDir((d) => (d === 1 ? -1 : 1) as 1 | -1);
    else { setSortCol(col); setSortDir(col === "name" || col === "partner" || col === "status" ? 1 : -1); }
  }

  const thCls = "cursor-pointer select-none whitespace-nowrap px-5 py-3 text-left text-[12px] font-semibold tracking-[0.02em] text-gp-fg-3 border-b border-t border-border";
  const thNum = "text-right";

  return (
    <div className={cn(!embedded && "rounded-xl border border-border bg-white")}>
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-gp-greyscale-25">
            {([
              { col: "name" as SortCol, label: "Merchant", num: false },
              { col: "partner" as SortCol, label: "Partner", num: false },
              { col: "volume" as SortCol, label: "Volume", num: true },
              { col: "markup_bps" as SortCol, label: "Margin BPS", num: true },
              { col: "net_rev" as SortCol, label: "Net revenue", num: true },
              { col: "target" as SortCol, label: "Target BPS", num: true },
              { col: "gap" as SortCol, label: "Gap", num: true },
              { col: "status" as SortCol, label: "Status", num: false },
            ]).map((h) => (
              <th
                key={h.col}
                className={cn(thCls, h.num && thNum, sortCol === h.col && "text-gp-fg-1")}
                onClick={() => handleSort(h.col)}
              >
                {h.label}
                <span className={cn("ml-1 text-[10px]", sortCol === h.col ? "text-gp-primary opacity-100" : "opacity-35")}>
                  ▲
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => {
            const target = getTargetBps(row);
            const gap = getGap(row);
            const status = gapStatus(gap);
            const onTgt = row.markup_bps >= target;
            const chipCls = status === "On Target" ? "gp-chip gp-chip-green" : status === "Below Target" ? "gp-chip gp-chip-yellow" : "gp-chip gp-chip-red";
            const initials = row.merchant_name.split(" ").map((w) => w[0]).slice(0, 2).join("");

            return (
              <tr
                key={row.merchant_id}
                className="cursor-pointer transition-colors hover:bg-gp-greyscale-25"
                onClick={() => router.push(`/re-pricing/merchants/${encodeURIComponent(row.merchant_id)}`)}
              >
                <td className="border-b border-gp-divider px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-gp-greyscale-50 text-[11px] font-semibold uppercase text-gp-fg-3">
                      {initials}
                    </span>
                    <div className="flex flex-col">
                      <span className="text-[14px] font-semibold text-gp-fg-1">{row.merchant_name}</span>
                      <span className="text-[12px] text-gp-fg-3">{row.mcc_description ?? ""}</span>
                    </div>
                  </div>
                </td>
                <td className="border-b border-gp-divider px-5 py-3.5">
                  <span className="gp-chip gp-chip-grey">{row.partner_name}</span>
                </td>
                <td className="border-b border-gp-divider px-5 py-3.5 text-right text-[14px] font-medium tabular-nums tracking-[0.24px] text-gp-fg-1">
                  {formatCurrency(row.volume)}
                </td>
                <td className={cn("border-b border-gp-divider px-5 py-3.5 text-right text-[14px] font-bold tabular-nums", onTgt ? "text-gp-success-200" : "text-gp-error-100")}>
                  {formatBPS(row.markup_bps)}
                </td>
                <td className={cn("border-b border-gp-divider px-5 py-3.5 text-right text-[14px] font-medium tabular-nums", row.net_revenue >= 0 ? "text-gp-success-200" : "text-gp-error-100")}>
                  {formatCurrency(row.net_revenue)}
                </td>
                <td className="border-b border-gp-divider px-5 py-3.5 text-right text-[14px] font-medium tabular-nums text-gp-fg-3">
                  {formatBPS(target)}
                </td>
                <td className={cn("border-b border-gp-divider px-5 py-3.5 text-right text-[14px] font-bold tabular-nums", gapColor(gap))}>
                  {gap >= 0 ? "+" : ""}{formatBPS(gap)}
                </td>
                <td className="border-b border-gp-divider px-5 py-3.5">
                  <span className={chipCls}>{status}</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
