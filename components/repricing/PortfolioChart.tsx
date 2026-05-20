"use client";

import { useMemo } from "react";
import {
  Bar,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card } from "@/components/ui/card";
import { formatBPS, formatCurrency } from "@/lib/repricing/formatters";
import type { PortfolioChartPoint } from "@/lib/repricing/types";

interface PortfolioChartProps {
  data: PortfolioChartPoint[];
  targetBps?: number;
}

const CHART_BLUE = "#4A8FE7";
const CHART_GREEN = "#22C55E";
const CHART_RED = "#EF4444";

function formatMonthLabel(value: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return value;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, 1);
  return date.toLocaleDateString("en-US", { month: "short" });
}

function formatVolumeAxis(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${Math.round(value / 1_000)}k`;
  return `$${Math.round(value)}`;
}

export function PortfolioChart({ data, targetBps = 65 }: PortfolioChartProps) {
  const chartData = useMemo(() => data, [data]);

  if (chartData.length === 0) {
    return (
      <Card className="flex h-full items-center justify-center p-5 text-sm text-muted-foreground">
        No chart data available
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <div className="border-b border-border px-4 py-3">
        <h3 className="text-sm font-bold text-foreground">Monthly Volume & Margin</h3>
      </div>
      <div className="p-4">
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData}>
              <XAxis dataKey="month" tickFormatter={formatMonthLabel} tick={{ fontSize: 11 }} />
              <YAxis
                yAxisId="left"
                tickFormatter={formatVolumeAxis}
                tick={{ fontSize: 11 }}
                width={48}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tickFormatter={(value) => `${value}`}
                tick={{ fontSize: 11 }}
                width={40}
              />
              <Tooltip
                formatter={(value, name) => {
                  const n = typeof value === "number" ? value : Number(value);
                  if (name === "volume") return [formatCurrency(n), "Volume"];
                  if (name === "markup_bps") return [formatBPS(n), "Avg Margin BPS"];
                  return [String(value ?? ""), String(name ?? "")];
                }}
                labelFormatter={(label) => formatMonthLabel(String(label))}
              />
              <Bar
                dataKey="volume"
                name="volume"
                fill={CHART_BLUE}
                yAxisId="left"
                radius={[2, 2, 0, 0]}
              />
              <Line
                dataKey="markup_bps"
                name="markup_bps"
                yAxisId="right"
                type="monotone"
                stroke="#9CA3AF"
                strokeWidth={2}
                dot={(props) => {
                  const { cx, cy, payload } = props;
                  if (cx == null || cy == null || !payload) return null;
                  const bps = Number(payload.markup_bps);
                  const color = bps >= targetBps ? CHART_GREEN : CHART_RED;
                  return <circle cx={cx} cy={cy} r={3} fill={color} stroke={color} />;
                }}
                activeDot={{ r: 4 }}
              />
              <ReferenceLine
                y={targetBps}
                yAxisId="right"
                stroke="#9CA3AF"
                strokeDasharray="5 5"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Card>
  );
}
