"use client";

import { KPICard } from "@/components/repricing/ui/KPICard";
import { formatBPS, formatCurrency, formatCurrencyExact, formatEffRate, formatNumber } from "@/lib/repricing/formatters";
import type { PortfolioMerchant } from "@/lib/repricing/types";

interface PortfolioKPIsProps {
  data: PortfolioMerchant[];
  periodLabel?: string;
}

export function PortfolioKPIs({ data, periodLabel = "LTM" }: PortfolioKPIsProps) {
  const totalVolume = data.reduce((sum, row) => sum + row.volume, 0);
  const totalTxns = data.reduce((sum, row) => sum + row.txn_count, 0);
  const totalFees = data.reduce((sum, row) => sum + row.total_fees, 0);
  const totalMonthlyFees = data.reduce((sum, row) => sum + row.monthly_fees, 0);
  const totalMarkup = data.reduce((sum, row) => sum + row.markup, 0);
  const avgTicket = totalTxns > 0 ? totalVolume / totalTxns : 0;
  const avgEffRate = totalVolume > 0 ? (totalFees + totalMonthlyFees) / totalVolume : 0;
  const avgMarkupBps = totalVolume > 0 ? (totalMarkup / totalVolume) * 10000 : 0;
  const totalNetRevenue = data.reduce((sum, row) => sum + row.net_revenue, 0);
  const netRevBps = totalVolume > 0 ? (totalNetRevenue / totalVolume) * 10000 : 0;

  // Missed revenue: sum of (target - actual) / 10000 * volume for merchants below target
  let missedRev = 0;
  let belowCount = 0;
  data.forEach((m) => {
    const target = m.target_bps ?? 62;
    if (m.markup_bps < target) {
      belowCount++;
      missedRev += ((target - m.markup_bps) / 10000) * m.volume;
    }
  });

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
        value={belowCount.toString()}
        valueSuffix={` / ${data.length}`}
        valueClassName="text-gp-error-100"
        subtitle="merchants"
      />
    </div>
  );
}
