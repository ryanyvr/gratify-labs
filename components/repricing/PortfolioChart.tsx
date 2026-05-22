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

import type { PortfolioChartPoint } from "@/lib/repricing/types";

const GP = {
  primary: "#0171FF",
  primary0: "#E6F0FF",
  success: "#40C4AA",
  border: "#DFE1E6",
  fg2: "#353849",
  fg3: "#666D80",
};

interface PortfolioChartProps {
  data: PortfolioChartPoint[];
  targetBps?: number;
  title?: string;
}

export function PortfolioChart({ data, targetBps, title }: PortfolioChartProps) {
  const formatted = useMemo(() => {
    return data.map((point) => {
      const [y, mo] = point.month.split("-");
      const label = y && mo
        ? ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][parseInt(mo) - 1] + " '" + y.slice(2)
        : point.month;
      return { ...point, label };
    });
  }, [data]);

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
            <XAxis
              dataKey="label"
              tick={{ fill: GP.fg3, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              yAxisId="left"
              tick={{ fill: GP.fg3, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fill: GP.fg3, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => `${v.toFixed(0)} bps`}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 8,
                border: `1px solid ${GP.border}`,
                fontSize: 12,
                fontFamily: "Inter Tight, sans-serif",
              }}
            />
            <Legend
              iconType="circle"
              wrapperStyle={{ fontSize: 11, fontFamily: "Inter Tight, sans-serif", color: GP.fg2, paddingTop: 16 }}
            />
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
