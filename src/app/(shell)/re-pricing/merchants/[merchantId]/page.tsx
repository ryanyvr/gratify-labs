import Link from "next/link";
import { notFound } from "next/navigation";

import { MonthlyDataTable } from "@/components/repricing/MonthlyDataTable";
import { MonthlyTrendChart } from "@/components/repricing/MonthlyTrendChart";
import { ScenarioWorkbench } from "@/components/repricing/ScenarioWorkbench";
import { WaterfallWithPeriod } from "@/components/repricing/WaterfallWithPeriod";
import {
  bpsColor,
  formatBPS,
  formatCurrency,
  formatEffRate,
  formatNumber,
  gapColor,
  gapStatus,
} from "@/lib/repricing/formatters";
import {
  getMerchantMonthly,
  getPartnerTargetBps,
} from "@/lib/repricing/queries";
import { assertNoSupabaseError, getRepricingSupabase } from "@/lib/repricing/supabase";
import { cn } from "@/lib/utils";
import type { PortfolioMerchant } from "@/lib/repricing/types";

const ORG_ID = "00000000-0000-0000-0000-000000000001";

export const dynamic = "force-dynamic";

interface MerchantPageProps {
  params: Promise<{ merchantId: string }>;
}

export default async function RePricingMerchantPage({ params }: MerchantPageProps) {
  const { merchantId: encodedMerchantId } = await params;
  const merchantId = decodeURIComponent(encodedMerchantId);

  const [{ data: merchant, error }, monthlyData] = await Promise.all([
    getRepricingSupabase()
      .from("mv_portfolio_summary")
      .select("*")
      .eq("org_id", ORG_ID)
      .eq("merchant_id", merchantId)
      .maybeSingle<PortfolioMerchant>(),
    getMerchantMonthly(merchantId),
  ]);

  assertNoSupabaseError(error, `Merchant profile (${merchantId})`);
  if (!merchant) notFound();

  const targetBps = (await getPartnerTargetBps(merchant.partner_name, merchant.mcc)) ?? 62;
  const effRate =
    merchant.volume > 0 ? (merchant.total_fees + merchant.monthly_fees) / merchant.volume : 0;
  const gap = merchant.markup_bps - targetBps;
  const status = gapStatus(gap);
  const chipCls =
    status === "On Target"
      ? "gp-chip lg gp-chip-green"
      : status === "Below Target"
        ? "gp-chip lg gp-chip-yellow"
        : "gp-chip lg gp-chip-red";

  const mccDescription = merchant.mcc_description ?? "—";
  const initials = merchant.merchant_name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <div className="text-[13px] text-gp-fg-3">
        <Link
          href="/re-pricing/dashboard"
          className="font-medium text-gp-primary hover:underline"
        >
          <i className="mdi mdi-arrow-left" style={{ verticalAlign: "-2px" }} /> Back to portfolio
        </Link>
      </div>

      {/* Hero card */}
      <div data-tour-id="detail-hero" className="rounded-xl border border-border bg-white p-6">
        <div className="flex items-start justify-between gap-6">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gp-primary-25 text-[16px] font-semibold uppercase text-gp-primary">
              {initials}
            </span>
            <div>
              <h2 className="text-[22px] font-semibold text-gp-fg-1">
                {merchant.merchant_name}
              </h2>
              <div className="mt-0.5 text-[13px] tracking-[0.2px] text-gp-fg-3">
                {merchant.partner_name} · MCC {merchant.mcc ?? "—"} ({mccDescription}) ·{" "}
                {(merchant.pricing_type ?? "IC_PLUS").replace("_", " ")} ·{" "}
                {merchant.months_active ?? "—"} months
              </div>
            </div>
          </div>
          <span className={chipCls}>{status}</span>
        </div>

        {/* 6-stat grid */}
        <div className="mt-6 grid grid-cols-6 gap-2 border-t border-gp-divider pt-5">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-gp-fg-3">
              Volume
            </label>
            <div className="mt-1.5 text-[22px] font-semibold tabular-nums text-gp-fg-1">
              {formatCurrency(merchant.volume)}
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-gp-fg-3">
              Transactions
            </label>
            <div className="mt-1.5 text-[22px] font-semibold tabular-nums text-gp-fg-1">
              {formatNumber(merchant.txn_count)}
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-gp-fg-3">
              Effective Rate
            </label>
            <div className="mt-1.5 text-[22px] font-semibold tabular-nums text-gp-fg-1">
              {formatEffRate(effRate)}
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-gp-fg-3">
              Net Revenue
            </label>
            <div
              className={cn(
                "mt-1.5 text-[22px] font-semibold tabular-nums",
                merchant.net_revenue >= 0 ? "text-gp-success-200" : "text-gp-error-100",
              )}
            >
              {formatCurrency(merchant.net_revenue)}
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-gp-fg-3">
              Margin BPS
            </label>
            <div
              className={cn(
                "mt-1.5 text-[22px] font-semibold tabular-nums",
                bpsColor(merchant.markup_bps, targetBps),
              )}
            >
              {formatBPS(merchant.markup_bps)}
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-gp-fg-3">
              Gap to target ({formatBPS(targetBps)})
            </label>
            <div
              className={cn(
                "mt-1.5 text-[22px] font-semibold tabular-nums",
                gapColor(gap),
              )}
            >
              {gap >= 0 ? "+" : ""}
              {formatBPS(gap)}
            </div>
          </div>
        </div>
      </div>

      {/* Charts side by side */}
      <div className="grid grid-cols-2 gap-5">
        <div data-tour-id="wf-chart">
          <WaterfallWithPeriod data={monthlyData} />
        </div>
        <MonthlyTrendChart data={monthlyData} targetBps={targetBps} />
      </div>

      {/* Underlying data (collapsible) */}
      <MonthlyDataTable data={monthlyData} />

      {/* Scenario builder + Email generator */}
      <div data-tour-id="sc-table">
        <ScenarioWorkbench data={monthlyData} targetBps={targetBps} />
      </div>
    </div>
  );
}
