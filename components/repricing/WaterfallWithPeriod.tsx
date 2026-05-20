"use client";

import { usePeriod } from "@/components/shell/PeriodContext";
import { WaterfallChart } from "@/components/repricing/WaterfallChart";
import type { MonthlySummary } from "@/lib/repricing/types";

interface WaterfallWithPeriodProps {
  data: MonthlySummary[];
}

export function WaterfallWithPeriod({ data }: WaterfallWithPeriodProps) {
  const { period } = usePeriod();
  return <WaterfallChart data={data} period={period} />;
}
