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

import { formatBPS } from "@/lib/repricing/formatters";
import type { MonthlySummary } from "@/lib/repricing/types";

const GP = {
  primary: "#0171FF",
  primary0: "#E6F0FF",
  error: "#DF1C41",
  border: "#DFE1E6",
  fg2: "#353849",
  fg3: "#666D80",
};

interface MonthlyTrendChartProps {
  data: MonthlySummary[];
  targetBps?: number;
}

function formatMonthLabel(value: string): string {
  const [y, mo] = value.split("-");
  if (!y || !mo) return value;
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return months[parseInt(mo) - 1] + " '" + y.slice(2);
}

export function MonthlyTrendChart({ data, targetBps = 65 }: MonthlyTrendChartProps) {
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
            <XAxis
              dataKey="label"
              tick={{ fill: GP.fg3, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: GP.fg3, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => v.toFixed(0)}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 8,
                border: `1px solid ${GP.border}`,
                fontSize: 12,
                fontFamily: "Inter Tight, sans-serif",
              }}
              formatter={((value: unknown, name: unknown) => {
                const v = Number(value ?? 0); if (name === "markup_bps") return [`${v.toFixed(1)} bps`, "Margin BPS"];
                if (name === "target") return [`${v.toFixed(1)} bps`, "Target"];
                return [String(v), typeof name === "string" ? name : ""];
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              }) as any}
            />
            <Legend
              iconType="circle"
              wrapperStyle={{ fontSize: 11, fontFamily: "Inter Tight, sans-serif", color: GP.fg2, paddingTop: 16 }}
            />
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
