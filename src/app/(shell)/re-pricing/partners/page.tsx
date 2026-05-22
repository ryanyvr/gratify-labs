import { PartnerCards } from "@/components/repricing/PartnerCards";
import { PageHeader } from "@/components/repricing/ui/PageHeader";
import { SubTabs } from "@/components/repricing/SubTabs";
import { getPartnerSummary } from "@/lib/repricing/queries";

export const dynamic = "force-dynamic";

export default async function PartnersPage() {
  const partnerData = await getPartnerSummary();

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Select a partner to review their merchants"
      />

      <SubTabs />

      <PartnerCards data={partnerData} />
    </div>
  );
}
