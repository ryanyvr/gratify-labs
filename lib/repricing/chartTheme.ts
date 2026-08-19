export const GP = {
  primary: "#0171FF",
  primary0: "#E6F0FF",
  success: "#40C4AA",
  error: "#DF1C41",
  border: "#DFE1E6",
  fg2: "#353849",
  fg3: "#666D80",
  fg4: "#808897",
} as const;

export const CHART_FONT_FAMILY = "Inter Tight, sans-serif";

export const chartTooltipStyle = {
  borderRadius: 8,
  border: `1px solid ${GP.border}`,
  fontSize: 12,
  fontFamily: CHART_FONT_FAMILY,
} as const;

export const chartLegendStyle = {
  fontSize: 11,
  fontFamily: CHART_FONT_FAMILY,
  color: GP.fg2,
  paddingTop: 16,
} as const;

export const chartAxisTick = { fill: GP.fg3, fontSize: 11 } as const;

/** Recharts axis props shared by every chart: no axis line, no tick line, GP tick style. */
export const chartAxisProps = {
  tick: chartAxisTick,
  axisLine: false,
  tickLine: false,
} as const;
