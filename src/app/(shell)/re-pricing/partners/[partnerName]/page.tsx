import { Percent } from "lucide-react";
import { MerchantTable } from "@/components/repricing/MerchantTable";
import { Badge } from "@/components/ui/badge";
import { KPICard } from "@/components/repricing/ui/KPICard";
import { PageHeader } from "@/components/repricing/ui/PageHeader";
import {
  bpsColor,
  formatBPS,
  formatCurrency,
  formatNumber,
  formatSignedBPS,
} from "@/lib/repricing/formatters";
import { getPartnerMerchants } from "@/lib/repricing/queries";
import { fetchOrgRow } from "@/lib/repricing/supabase";
import type { PartnerSummary } from "@/lib/repricing/types";

export const dynamic = "force-dynamic";

interface PartnerPageProps {
  params: Promise<{ partnerName: string }>;
}

export default async function RePricingPartnerPage({ params }: PartnerPageProps) {
  const { partnerName: encoded } = await params;
  const partnerName = decodeURIComponent(encoded);

  const [partner, merchants] = await Promise.all([
    fetchOrgRow<PartnerSummary>("mv_partner_summary", `Partner summary (${partnerName})`, {
      filters: { partner_name: partnerName },
    }),
    getPartnerMerchants(partnerName),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        backHref="/re-pricing/dashboard"
        title={partner.partner_name}
        subtitle={partner.mcc_description ?? undefined}
      />

      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        <KPICard label="Merchants" value={formatNumber(partner.merchant_count)} />
        <KPICard label="Total Volume" value={formatCurrency(partner.total_volume)} />
        <KPICard
          label="Actual BPS"
          value={formatBPS(partner.actual_bps)}
          valueClassName={bpsColor(partner.actual_bps)}
        />
        <div className="rounded-lg border border-[#E5E7EB] bg-white p-5">
          <Percent className="mb-4 h-5 w-5 text-[#9CA3AF]" />
          <p className="text-[13px] font-medium text-[#6B7280]">BPS Variance</p>
          <div className="mt-2">
            <Badge variant={partner.bps_variance <= 0 ? "success" : "danger"}>
              {formatSignedBPS(partner.bps_variance)}
            </Badge>
          </div>
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold text-[#1A1A2E]">Merchants</h2>
        <MerchantTable data={merchants} />
      </div>
    </div>
  );
}
