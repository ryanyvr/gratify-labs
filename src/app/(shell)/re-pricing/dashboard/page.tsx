import { Leaderboard } from "@/components/repricing/Leaderboard";
import { MerchantSearch } from "@/components/repricing/MerchantSearch";
import { PartnerCards } from "@/components/repricing/PartnerCards";
import { PortfolioChart } from "@/components/repricing/PortfolioChart";
import { PortfolioKPIs } from "@/components/repricing/PortfolioKPIs";
import { PageHeader } from "@/components/repricing/ui/PageHeader";
import { SubTabs } from "@/components/repricing/SubTabs";
import {
  getPartnerSummary,
  getPortfolioMonthly,
  getPortfolioSummary,
} from "@/lib/repricing/queries";
import type { PartnerSummary, PortfolioChartPoint } from "@/lib/repricing/types";

export const dynamic = "force-dynamic";

export default async function RePricingDashboardPage() {
  const [portfolioData, partnerData, monthlyData] = await Promise.all([
    getPortfolioSummary(),
    getPartnerSummary(),
    getPortfolioMonthly(),
  ]);

  const chartData: PortfolioChartPoint[] =
    monthlyData.length > 0
      ? monthlyData
      : partnerData.map((partner: PartnerSummary) => ({
          month: partner.partner_name,
          volume: partner.total_volume,
          markup_bps: partner.actual_bps,
        }));

  return (
    <div>
      <PageHeader
        title="Rate Review"
        subtitle="Identify margin gaps, model repricing, and draft outreach"
      />

      <SubTabs />

      <div data-tour-id="bu-cards">
        <PartnerCards data={partnerData} />
      </div>

      <div data-tour-id="portfolio-kpis">
        <PortfolioKPIs data={portfolioData} />
      </div>

      <div className="mb-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PortfolioChart data={chartData} targetBps={65} />
        </div>
        <Leaderboard data={portfolioData} />
      </div>

      <div data-tour-id="portfolio-table">
        <MerchantSearch data={portfolioData} />
      </div>
    </div>
  );
}
