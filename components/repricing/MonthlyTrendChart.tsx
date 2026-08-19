"use client";

import {
  Area,
  ComposedChart,
  Line,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import { GP, chartAxisProps, chartLegendStyle, chartTooltipStyle } from "@/lib/repricing/chartTheme";
import { formatMonthLabel } from "@/lib/repricing/formatters";
import { PORTFOLIO_TARGET_BPS } from "@/lib/repricing/constants";
import type { MonthlySummary } from "@/lib/repricing/types";

interface MonthlyTrendChartProps {
  data: MonthlySummary[];
  targetBps?: number;
}

export function MonthlyTrendChart({
  data,
  targetBps = PORTFOLIO_TARGET_BPS,
}: MonthlyTrendChartProps) {
  const chartData = data.map((m) => ({
    month: m.month,
    label: formatMonthLabel(m.month),
    markup_bps: m.markup_bps,
    target: targetBps,
  }));

  return (
    <div className="rounded-xl border border-border bg-white">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <span className="text-[14px] font-semibold text-gp-fg-1">Margin BPS — monthly trend</span>
        <span className="text-[12px] text-gp-fg-3">Target line dashed</span>
      </div>
      <div className="p-5">
        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
            <CartesianGrid stroke={GP.border} vertical={false} />
            <XAxis dataKey="label" {...chartAxisProps} />
            <YAxis {...chartAxisProps} tickFormatter={(v: number) => v.toFixed(0)} />
            <Tooltip
              contentStyle={chartTooltipStyle}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={((value: any, name: any) => {
                const v = Number(value ?? 0); if (name === "markup_bps") return [`${v.toFixed(1)} bps`, "Margin BPS"];
                if (name === "target") return [`${v.toFixed(1)} bps`, "Target"];
                return [String(v), name ?? ""];
              }) as any}
            />
            <Legend iconType="circle" wrapperStyle={chartLegendStyle} />
            <Area
              dataKey="markup_bps"
              name="Margin BPS"
              stroke={GP.primary}
              fill={GP.primary0}
              strokeWidth={2}
              dot={{ fill: GP.primary, r: 3, strokeWidth: 1.5, stroke: "#fff" }}
              type="monotone"
            />
            <Line
              dataKey="target"
              name="Target"
              stroke={GP.error}
              strokeDasharray="6 4"
              strokeWidth={1.5}
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
