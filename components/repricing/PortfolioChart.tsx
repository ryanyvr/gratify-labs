"use client";

import { useMemo } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { GP, chartAxisProps, chartLegendStyle, chartTooltipStyle } from "@/lib/repricing/chartTheme";
import { formatMonthLabel } from "@/lib/repricing/formatters";
import type { PortfolioChartPoint } from "@/lib/repricing/types";

interface PortfolioChartProps {
  data: PortfolioChartPoint[];
  targetBps?: number;
  title?: string;
}

export function PortfolioChart({ data, targetBps, title }: PortfolioChartProps) {
  const formatted = useMemo(
    () => data.map((point) => ({ ...point, label: formatMonthLabel(point.month) })),
    [data],
  );

  return (
    <div className="rounded-xl border border-border bg-white">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <span className="text-[14px] font-semibold text-gp-fg-1">
          {title ?? "Monthly volume & margin BPS"}
        </span>
        <span className="text-[12px] text-gp-fg-3">Volume bars · Margin line</span>
      </div>
      <div className="p-5">
        <ResponsiveContainer width="100%" height={260}>
          <ComposedChart data={formatted} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
            <CartesianGrid stroke={GP.border} vertical={false} />
            <XAxis dataKey="label" {...chartAxisProps} />
            <YAxis
              yAxisId="left"
              {...chartAxisProps}
              tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              {...chartAxisProps}
              tickFormatter={(v: number) => `${v.toFixed(0)} bps`}
            />
            <Tooltip contentStyle={chartTooltipStyle} />
            <Legend iconType="circle" wrapperStyle={chartLegendStyle} />
            <Bar
              yAxisId="left"
              dataKey="volume"
              name="Volume"
              fill={GP.primary0}
              radius={[3, 3, 0, 0]}
            />
            <Line
              yAxisId="right"
              dataKey="markup_bps"
              name="Margin BPS"
              stroke={GP.success}
              strokeWidth={2}
              dot={{ fill: GP.success, r: 3, strokeWidth: 1.5, stroke: "#fff" }}
              type="monotone"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
