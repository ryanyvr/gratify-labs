import { assertNoSupabaseError, fetchOrgRows, orgQuery } from "./supabase";
import { toBps } from "./metrics";
import type {
  FeeDecomposition,
  MonthlySummary,
  NetworkFeeSummary,
  PartnerSummary,
  PortfolioChartPoint,
  PortfolioMerchant,
} from "./types";

export async function getPortfolioSummary(): Promise<PortfolioMerchant[]> {
  return fetchOrgRows<PortfolioMerchant>("mv_portfolio_summary", "getPortfolioSummary", {
    orderBy: { column: "volume", ascending: false },
  });
}

export async function getPortfolioMonthly(): Promise<PortfolioChartPoint[]> {
  const rows = await fetchOrgRows<{ month: string; volume: number; markup: number }>(
    "mv_monthly_summary",
    "getPortfolioMonthly",
    { select: "month, volume, markup", orderBy: { column: "month" } },
  );

  const byMonth = new Map<string, { volume: number; markup: number }>();
  for (const row of rows) {
    const month = String(row.month);
    const existing = byMonth.get(month) ?? { volume: 0, markup: 0 };
    existing.volume += Number(row.volume);
    existing.markup += Number(row.markup);
    byMonth.set(month, existing);
  }

  return Array.from(byMonth.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, totals]) => ({
      month,
      volume: totals.volume,
      markup_bps: toBps(totals.markup, totals.volume),
    }));
}

export async function getPartnerSummary(): Promise<PartnerSummary[]> {
  return fetchOrgRows<PartnerSummary>("mv_partner_summary", "getPartnerSummary", {
    orderBy: { column: "total_volume", ascending: false },
  });
}

export async function getMerchantMonthly(merchantId: string): Promise<MonthlySummary[]> {
  return fetchOrgRows<MonthlySummary>("mv_monthly_summary", "getMerchantMonthly", {
    filters: { merchant_id: merchantId },
    orderBy: { column: "month" },
  });
}

export async function getMerchantFeeDecomp(merchantId: string): Promise<FeeDecomposition[]> {
  return fetchOrgRows<FeeDecomposition>("mv_fee_decomposition", "getMerchantFeeDecomp", {
    filters: { merchant_id: merchantId },
    orderBy: { column: "volume", ascending: false },
  });
}

export async function getMerchantNetworkFees(merchantId: string): Promise<NetworkFeeSummary[]> {
  return fetchOrgRows<NetworkFeeSummary>("mv_network_fee_summary", "getMerchantNetworkFees", {
    filters: { merchant_id: merchantId },
    orderBy: { column: "total_fee", ascending: false },
  });
}

export async function getPartnerMerchants(partnerName: string): Promise<PortfolioMerchant[]> {
  return fetchOrgRows<PortfolioMerchant>("mv_portfolio_summary", "getPartnerMerchants", {
    filters: { partner_name: partnerName },
    orderBy: { column: "volume", ascending: false },
  });
}

export async function getPartnerTargetBps(
  partnerName: string,
  mcc: number | null,
): Promise<number | null> {
  const exactQuery = orgQuery("partner_config", {
    select: "target_bps",
    filters: { partner_name: partnerName },
  });

  const { data: exactData, error: exactError } =
    mcc === null
      ? await exactQuery.is("mcc", null).maybeSingle()
      : await exactQuery.eq("mcc", mcc).maybeSingle();

  assertNoSupabaseError(exactError, "getPartnerTargetBps (exact)");
  const exactTarget = (exactData as { target_bps?: number | null } | null)?.target_bps;
  if (exactTarget != null) {
    return Number(exactTarget);
  }

  const { data: fallbackData, error: fallbackError } = await orgQuery("partner_config", {
    select: "target_bps",
    filters: { partner_name: partnerName },
  })
    .is("mcc", null)
    .maybeSingle();

  assertNoSupabaseError(fallbackError, "getPartnerTargetBps (fallback)");
  const fallbackTarget = (fallbackData as { target_bps?: number | null } | null)?.target_bps;
  return fallbackTarget != null ? Number(fallbackTarget) : null;
}
