import { describe, expect, it } from "vitest";

import {
  bpsBgColor,
  bpsColor,
  formatBPS,
  formatCurrency,
  formatCurrencyExact,
  formatEffRate,
  formatNumber,
  formatPercent,
  gapColor,
  gapStatus,
  statusChipClass,
} from "@/lib/repricing/formatters";

describe("formatCurrency", () => {
  it("formats whole dollars with thousands separators", () => {
    expect(formatCurrency(1234567.89)).toBe("$1,234,568");
    expect(formatCurrency(0)).toBe("$0");
  });

  it("moves the sign in front of the dollar symbol", () => {
    expect(formatCurrency(-2500)).toBe("-$2,500");
  });
});

describe("formatCurrencyExact", () => {
  it("always keeps two decimals", () => {
    expect(formatCurrencyExact(1234.5)).toBe("$1,234.50");
    expect(formatCurrencyExact(-0.005)).toBe("-$0.01");
  });
});

describe("formatBPS", () => {
  it("rounds to one decimal", () => {
    expect(formatBPS(64.449)).toBe("64.4");
    expect(formatBPS(-12)).toBe("-12.0");
  });
});

describe("formatPercent", () => {
  it("scales a ratio to percent with two decimals", () => {
    expect(formatPercent(0.12345)).toBe("12.35%");
    expect(formatPercent(0)).toBe("0.00%");
  });
});

describe("formatEffRate", () => {
  it("scales a ratio to percent with three decimals", () => {
    expect(formatEffRate(0.0212345)).toBe("2.123%");
  });
});

describe("formatNumber", () => {
  it("groups thousands", () => {
    expect(formatNumber(1234567)).toBe("1,234,567");
  });
});

describe("bpsColor", () => {
  it("treats the target as passing", () => {
    expect(bpsColor(65)).toBe("text-gp-success-200");
    expect(bpsColor(64.9)).toBe("text-gp-error-100");
  });

  it("honours a custom target", () => {
    expect(bpsColor(40, 40)).toBe("text-gp-success-200");
    expect(bpsColor(39, 40)).toBe("text-gp-error-100");
  });
});

describe("bpsBgColor", () => {
  it("returns background and text classes per side of target", () => {
    expect(bpsBgColor(70)).toBe("bg-gp-success-0 text-gp-success-200");
    expect(bpsBgColor(10, 20)).toBe("bg-gp-error-0 text-gp-error-100");
  });
});

describe("gapColor", () => {
  it("maps gap magnitude to a severity color", () => {
    expect(gapColor(0)).toBe("text-gp-success-200");
    expect(gapColor(-49.9)).toBe("text-gp-warning-200");
    expect(gapColor(-50)).toBe("text-gp-error-100");
  });
});

describe("gapStatus", () => {
  it("maps gap magnitude to a status label", () => {
    expect(gapStatus(5)).toBe("On Target");
    expect(gapStatus(0)).toBe("On Target");
    expect(gapStatus(-1)).toBe("Below Target");
    expect(gapStatus(-50)).toBe("Critical");
  });
});

describe("statusChipClass", () => {
  it("maps known statuses to chip classes", () => {
    expect(statusChipClass("On Target")).toBe("gp-chip gp-chip-green");
    expect(statusChipClass("Below Target")).toBe("gp-chip gp-chip-yellow");
  });

  it("falls back to the red chip for anything else", () => {
    expect(statusChipClass("Critical")).toBe("gp-chip gp-chip-red");
    expect(statusChipClass("unknown")).toBe("gp-chip gp-chip-red");
  });
});
