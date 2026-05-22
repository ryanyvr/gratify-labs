"use client";

import { useRouter } from "next/navigation";

import { formatBPS, formatCurrency } from "@/lib/repricing/formatters";
import { cn } from "@/lib/utils";

interface LeaderboardEntry {
  merchant_id: string;
  merchant_name: string;
  volume: number;
  markup_bps: number;
  target_bps?: number | null;
}

interface LeaderboardProps {
  data: LeaderboardEntry[];
  targetBps?: number;
  title?: string;
}

export function Leaderboard({ data, targetBps = 62, title = "Top merchants" }: LeaderboardProps) {
  const router = useRouter();
  const top5 = [...data].sort((a, b) => b.volume - a.volume).slice(0, 5);

  return (
    <div className="rounded-xl border border-border bg-white">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <span className="text-[14px] font-semibold text-gp-fg-1">{title}</span>
        <span className="text-[12px] text-gp-fg-3">By volume</span>
      </div>
      <div className="px-4 py-2">
        <table className="w-full border-collapse">
          <tbody>
            {top5.map((merchant, index) => {
              const target = merchant.target_bps ?? targetBps;
              const onTgt = merchant.markup_bps >= target;

              return (
                <tr
                  key={merchant.merchant_id}
                  onClick={() =>
                    router.push(`/re-pricing/merchants/${encodeURIComponent(merchant.merchant_id)}`)
                  }
                  className="cursor-pointer transition-colors hover:bg-gp-greyscale-25"
                >
                  <td className="border-b border-gp-divider px-3 py-2.5 text-[13px] font-medium text-gp-fg-1">
                    <span className="mr-2.5 inline-flex h-[22px] w-[22px] items-center justify-center rounded-md bg-gp-primary-25 text-[11px] font-semibold text-gp-primary">
                      {index + 1}
                    </span>
                    {merchant.merchant_name}
                  </td>
                  <td className="border-b border-gp-divider px-3 py-2.5 text-right text-[13px] font-medium tabular-nums text-gp-fg-1">
                    {formatCurrency(merchant.volume)}
                  </td>
                  <td
                    className={cn(
                      "border-b border-gp-divider px-3 py-2.5 text-right text-[13px] font-semibold tabular-nums",
                      onTgt ? "text-gp-success-200" : "text-gp-error-100",
                    )}
                  >
                    {formatBPS(merchant.markup_bps)} bps
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
