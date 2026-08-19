"use client";

import { KPICard } from "@/components/repricing/ui/KPICard";
import { BPS_PER_UNIT } from "@/lib/repricing/constants";
import { formatBPS, formatCurrency, formatCurrencyExact, formatEffRate, formatNumber } from "@/lib/repricing/formatters";
import { resolveTargetBps, sumBy, toBps } from "@/lib/repricing/metrics";
import type { PortfolioMerchant } from "@/lib/repricing/types";

interface PortfolioKPIsProps {
  data: PortfolioMerchant[];
  periodLabel?: string;
}

export function PortfolioKPIs({ data, periodLabel = "LTM" }: PortfolioKPIsProps) {
  const totalVolume = sumBy(data, (row) => row.volume);
  const totalTxns = sumBy(data, (row) => row.txn_count);
  const totalFees = sumBy(data, (row) => row.total_fees);
  const totalMonthlyFees = sumBy(data, (row) => row.monthly_fees);
  const avgTicket = totalTxns > 0 ? totalVolume / totalTxns : 0;
  const avgEffRate = totalVolume > 0 ? (totalFees + totalMonthlyFees) / totalVolume : 0;
  const netRevBps = toBps(
    sumBy(data, (row) => row.net_revenue),
    totalVolume,
  );

  const belowTarget = data.filter((row) => row.markup_bps < resolveTargetBps(row));
  // Missed revenue: shortfall in BPS priced against each below-target merchant's volume
  const missedRev = sumBy(
    belowTarget,
    (row) => ((resolveTargetBps(row) - row.markup_bps) / BPS_PER_UNIT) * row.volume,
  );

  return (
    <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      <KPICard
        label="Volume"
        value={formatCurrency(totalVolume)}
        subtitle={periodLabel}
      />
      <KPICard
        label="Transactions"
        value={formatNumber(totalTxns)}
        subtitle={periodLabel}
      />
      <KPICard
        label="Avg Ticket"
        value={formatCurrencyExact(avgTicket)}
        subtitle="per transaction"
      />
      <KPICard
        label="Effective Rate"
        value={formatEffRate(avgEffRate)}
        subtitle={`${formatBPS(netRevBps)} BPS net`}
      />
      <KPICard
        label="Missed Revenue"
        value={formatCurrency(missedRev)}
        valueClassName="text-gp-error-100"
        subtitle="vs target"
      />
      <KPICard
        label="Below Target"
        value={belowTarget.length.toString()}
        valueSuffix={` / ${data.length}`}
        valueClassName="text-gp-error-100"
        subtitle="merchants"
      />
    </div>
  );
}
