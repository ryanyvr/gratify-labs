import { Leaderboard } from "@/components/repricing/Leaderboard";
import { MerchantSearch } from "@/components/repricing/MerchantSearch";
import { PartnerCards } from "@/components/repricing/PartnerCards";
import { PortfolioChart } from "@/components/repricing/PortfolioChart";
import { PortfolioKPIs } from "@/components/repricing/PortfolioKPIs";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/repricing/ui/PageHeader";
import {
  getPartnerSummary,
  getPortfolioMonthly,
  getPortfolioSummary,
} from "@/lib/repricing/queries";
import type { PartnerSummary, PortfolioChartPoint } from "@/lib/repricing/types";

export const dynamic = "force-dynamic";

export default async function RePricingDashboardPage() {
  // TODO: filter portfolio data by usePeriod() — see GRA-56
  const [portfolioData, partnerData, monthlyData] = await Promise.all([
    getPortfolioSummary(),
    getPartnerSummary(),
    getPortfolioMonthly(),
  ]);

  const chartData: PortfolioChartPoint[] =
    monthlyData.length > 0
      ? monthlyData
      : // TODO: add monthly portfolio aggregate query for real month-by-month chart — see GRA-56
        partnerData.map((partner: PartnerSummary) => ({
          month: partner.partner_name,
          volume: partner.total_volume,
          markup_bps: partner.actual_bps,
        }));

  return (
    <div className="space-y-6">
      <PageHeader title="Portfolio Health" subtitle="Re-Pricing Dashboard" />
      <PartnerCards data={partnerData} />
      <PortfolioKPIs data={portfolioData} />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PortfolioChart data={chartData} targetBps={65} />
        </div>
        <Leaderboard data={portfolioData} />
      </div>
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-semibold text-[#1A1A2E]">Merchants</h2>
        <Badge variant="secondary">{portfolioData.length}</Badge>
      </div>
      <MerchantSearch data={portfolioData} />
    </div>
  );
}
