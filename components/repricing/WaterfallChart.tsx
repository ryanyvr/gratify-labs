"use client";

import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import { formatCurrency } from "@/lib/repricing/formatters";
import { cn } from "@/lib/utils";
import type { MonthlySummary } from "@/lib/repricing/types";

const GP = {
  primary: "#0171FF",
  error: "#DF1C41",
  success: "#40C4AA",
  border: "#DFE1E6",
  fg3: "#666D80",
  fg4: "#808897",
};

interface WaterfallChartProps {
  data: MonthlySummary[];
  period: number;
}

interface WaterfallBar {
  name: string;
  bottom: number;
  value: number;
  color: string;
}

type WFPeriod = 1 | 3 | 12 | 0;

const WF_PERIODS: { label: string; value: WFPeriod }[] = [
  { label: "Last mo", value: 1 },
  { label: "3M", value: 3 },
  { label: "LTM", value: 12 },
  { label: "All", value: 0 },
];

function sumBy(rows: MonthlySummary[], fn: (r: MonthlySummary) => number): number {
  return rows.reduce((a, r) => a + fn(r), 0);
}

export function WaterfallChart({ data, period: _globalPeriod }: WaterfallChartProps) {
  const [wfPeriod, setWfPeriod] = useState<WFPeriod>(12);

  const scopedData = useMemo(() => {
    const sorted = [...data].sort((a, b) => a.month.localeCompare(b.month));
    if (wfPeriod === 0) return sorted;
    return sorted.slice(-wfPeriod);
  }, [data, wfPeriod]);

  const chartData = useMemo<WaterfallBar[]>(() => {
    const allIn = sumBy(scopedData, (r) => r.total_fees) + sumBy(scopedData, (r) => r.monthly_fees);
    const ic = sumBy(scopedData, (r) => r.interchange);
    const nw = sumBy(scopedData, (r) => r.network_costs);
    const nr = sumBy(scopedData, (r) => r.net_revenue);
    const ebitda = nr;

    const bars: Array<{ label: string; range: [number, number]; color: string }> = [
      { label: "All-in\nRevenue", range: [0, allIn], color: GP.primary },
      { label: "Inter-\nchange", range: [allIn - ic, allIn], color: GP.error },
      { label: "Network\nCosts", range: [allIn - ic - nw, allIn - ic], color: GP.error },
      { label: "ACH +\nCB", range: [nr, allIn - ic - nw], color: GP.error },
      { label: "Net\nRevenue", range: [0, nr], color: GP.primary },
      { label: "Install +\nPayFac", range: [ebitda, nr], color: nr > ebitda ? GP.error : "transparent" },
      { label: "EBITDA", range: [0, ebitda], color: GP.success },
    ];

    return bars.map((b) => {
      const lo = Math.min(b.range[0], b.range[1]);
      const hi = Math.max(b.range[0], b.range[1]);
      return { name: b.label, bottom: lo, value: hi - lo, color: b.color };
    });
  }, [scopedData]);

  return (
    <div className="rounded-xl border border-border bg-white">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <span className="text-[14px] font-semibold text-gp-fg-1">Fee waterfall</span>
        <div className="seg-group">
          {WF_PERIODS.map((p) => (
            <button
              key={p.value}
              type="button"
              className={cn("seg", wfPeriod === p.value && "active")}
              onClick={() => setWfPeriod(p.value)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
      <div className="p-5">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={chartData} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
            <CartesianGrid stroke={GP.border} vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: GP.fg3 }}
              axisLine={false}
              tickLine={false}
              interval={0}
            />
            <YAxis
              tickFormatter={(v) => formatCurrency(Number(v))}
              tick={{ fontSize: 11, fill: GP.fg3 }}
              axisLine={false}
              tickLine={false}
              width={72}
            />
            <Tooltip
              formatter={(value) => formatCurrency(Math.abs(Number(value ?? 0)))}
              contentStyle={{
                borderRadius: 8,
                border: `1px solid ${GP.border}`,
                fontSize: 12,
                fontFamily: "Inter Tight, sans-serif",
              }}
            />
            <Bar dataKey="bottom" stackId="wf" fill="transparent" />
            <Bar dataKey="value" stackId="wf" radius={[4, 4, 4, 4]}>
              {chartData.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
