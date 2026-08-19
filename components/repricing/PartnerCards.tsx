"use client";

import { useRouter } from "next/navigation";

import { bpsColor, formatBPS, formatCurrency, formatEffRate } from "@/lib/repricing/formatters";
import { resolveTargetBps } from "@/lib/repricing/metrics";
import { cn } from "@/lib/utils";
import type { PartnerSummary } from "@/lib/repricing/types";

interface PartnerCardsProps {
  data: PartnerSummary[];
  /** Optional: highlight the selected partner */
  selected?: string | null;
  /** Optional: toggle selection instead of navigating */
  onSelect?: (name: string | null) => void;
}

export function PartnerCards({ data, selected, onSelect }: PartnerCardsProps) {
  const router = useRouter();
  const maxVol = Math.max(...data.map((p) => p.total_volume), 1);

  return (
    <div className="mb-6 grid grid-cols-3 gap-4">
      {data.map((partner) => {
        const targetBps = resolveTargetBps(partner);
        const avgEffRate =
          partner.total_volume > 0 ? partner.total_fees / partner.total_volume : 0;
        const onTgt = partner.actual_bps >= targetBps;
        const barPct = (partner.total_volume / maxVol) * 100;
        const barCol = onTgt
          ? "var(--gp-success-100)"
          : partner.actual_bps > 0
            ? "var(--gp-warning-100)"
            : "var(--gp-error-100)";
        const initials = partner.partner_name.replace("Partner ", "P");
        const isActive = selected === partner.partner_name;

        return (
          <button
            key={partner.partner_name}
            type="button"
            className={cn(
              "rounded-xl border bg-white p-5 text-left transition-colors",
              isActive
                ? "border-gp-primary bg-gp-primary-0"
                : "border-border hover:border-gp-primary",
            )}
            onClick={() => {
              if (onSelect) {
                onSelect(isActive ? null : partner.partner_name);
              } else {
                router.push(`/re-pricing/partners/${encodeURIComponent(partner.partner_name)}`);
              }
            }}
          >
            {/* Top: logo + name */}
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gp-primary-25 text-[14px] font-bold text-gp-primary">
                {initials}
              </div>
              <div>
                <div className="text-[15px] font-semibold text-gp-fg-1">
                  {partner.partner_name}
                </div>
                <div className="text-[12px] text-gp-fg-3">
                  MCC {partner.mcc ?? "—"} · {partner.mcc_description ?? "Mixed"} ·{" "}
                  {partner.merchant_count} merchants
                </div>
              </div>
            </div>

            {/* Stats 2x2 */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-gp-fg-3">
                  Volume
                </div>
                <div className="mt-0.5 text-[16px] font-semibold tabular-nums text-gp-fg-1">
                  {formatCurrency(partner.total_volume)}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-gp-fg-3">
                  Effective Rate
                </div>
                <div className="mt-0.5 text-[16px] font-semibold tabular-nums text-gp-fg-1">
                  {formatEffRate(avgEffRate)}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-gp-fg-3">
                  Target BPS
                </div>
                <div className="mt-0.5 text-[16px] font-semibold tabular-nums text-gp-fg-1">
                  {formatBPS(targetBps)}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-gp-fg-3">
                  Margin BPS
                </div>
                <div
                  className={cn(
                    "mt-0.5 text-[16px] font-semibold tabular-nums",
                    bpsColor(partner.actual_bps, targetBps),
                  )}
                >
                  {formatBPS(partner.actual_bps)}
                </div>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-4 h-1 overflow-hidden rounded-sm bg-gp-greyscale-50">
              <div
                className="h-full rounded-sm transition-all duration-500"
                style={{ width: `${barPct}%`, background: barCol }}
              />
            </div>
          </button>
        );
      })}
    </div>
  );
}
