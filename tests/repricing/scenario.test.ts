import { describe, expect, it } from "vitest";

import {
  aggregateLTM,
  computeScenario,
  getProdRev,
  MAX_COMP,
  type LTMAggregation,
  type Scenario,
} from "@/lib/repricing/scenario";
import type { MonthlySummary } from "@/lib/repricing/types";

function month(overrides: Partial<MonthlySummary> & Pick<MonthlySummary, "month">): MonthlySummary {
  return {
    org_id: "org",
    merchant_id: "merchant",
    merchant_name: "Merchant",
    partner_name: "Partner",
    txn_count: 0,
    volume: 0,
    interchange: 0,
    markup: 0,
    total_fees: 0,
    cp_volume: 0,
    cnp_volume: 0,
    avg_ticket: 0,
    ic_pct: 0,
    markup_pct: 0,
    markup_bps: 0,
    eff_rate_pct: 0,
    monthly_fees: 0,
    network_costs: 0,
    net_revenue: 0,
    ...overrides,
  };
}

const months: MonthlySummary[] = [
  month({
    month: "2025-03-01",
    txn_count: 300,
    volume: 300_000,
    total_fees: 6_000,
    interchange: 4_000,
    monthly_fees: 300,
    network_costs: 200,
    net_revenue: 1_500,
    markup: 1_800,
  }),
  month({
    month: "2025-01-01",
    txn_count: 100,
    volume: 100_000,
    total_fees: 2_000,
    interchange: 1_400,
    monthly_fees: 100,
    network_costs: 50,
    net_revenue: 450,
    markup: 600,
  }),
  month({
    month: "2025-02-01",
    txn_count: 200,
    volume: 200_000,
    total_fees: 4_000,
    interchange: 2_800,
    monthly_fees: 200,
    network_costs: 100,
    net_revenue: 900,
    markup: 1_200,
  }),
];

describe("aggregateLTM", () => {
  it("sums every month when period is 0 and derives bps metrics", () => {
    const ltm = aggregateLTM(months, 0);

    expect(ltm.txns).toBe(600);
    expect(ltm.vol).toBe(600_000);
    expect(ltm.fees).toBe(12_000);
    expect(ltm.ic).toBe(8_200);
    expect(ltm.mf).toBe(600);
    expect(ltm.nw).toBe(350);
    expect(ltm.nr).toBe(2_850);
    expect(ltm.markup).toBe(3_600);
    expect(ltm.fs).toBe(4_200);
    expect(ltm.fsBps).toBeCloseTo(70, 10);
    expect(ltm.allInER).toBeCloseTo(0.021, 10);
    expect(ltm.nrBps).toBeCloseTo(47.5, 10);
  });

  it("sorts by month ascending and keeps only the most recent months of the period", () => {
    const ltm = aggregateLTM(months, 2);

    expect(ltm.vol).toBe(500_000);
    expect(ltm.txns).toBe(500);
    expect(ltm.markup).toBe(3_000);
  });

  it("does not mutate the input array", () => {
    const input = [...months];
    aggregateLTM(input, 0);
    expect(input.map((row) => row.month)).toEqual(months.map((row) => row.month));
  });

  it("returns zeroed rate metrics when there is no volume", () => {
    const ltm = aggregateLTM([month({ month: "2025-01-01", markup: 10, monthly_fees: 5 })], 0);

    expect(ltm.fsBps).toBe(0);
    expect(ltm.allInER).toBe(0);
    expect(ltm.nrBps).toBe(0);
  });

  it("returns zeros for an empty month list", () => {
    expect(aggregateLTM([], 12)).toEqual({
      txns: 0,
      vol: 0,
      fees: 0,
      ic: 0,
      mf: 0,
      nw: 0,
      nr: 0,
      markup: 0,
      fs: 0,
      fsBps: 0,
      allInER: 0,
      nrBps: 0,
    });
  });
});

describe("getProdRev", () => {
  it("returns 0 for unknown products and for None", () => {
    expect(getProdRev("Nope", 1_000_000)).toBe(0);
    expect(getProdRev("None", 1_000_000)).toBe(0);
  });

  it("prices %V products off volume", () => {
    expect(getProdRev("Gross Billing 0.07%", 1_000_000)).toBeCloseTo(700, 10);
  });

  it("prices $M products as twelve monthly charges regardless of volume", () => {
    expect(getProdRev("Non-PCI (Standard $69.95)", 0)).toBeCloseTo(839.4, 10);
    expect(getProdRev("Non-PCI (Low $59.00)", 5_000_000)).toBeCloseTo(708, 10);
  });

  it("prices $U products off the estimated unit count", () => {
    expect(getProdRev("Account Updater $1 per", 0)).toBe(600);
  });
});

const baseLtm: LTMAggregation = aggregateLTM(months, 0);

function scenario(overrides: Partial<Scenario> = {}): Scenario {
  return { marginPct: 0, txnFee: 0, p1: "None", p2: "None", p3: "None", ...overrides };
}

describe("computeScenario", () => {
  it("computes revenue components for a margin increase", () => {
    const result = computeScenario(scenario({ marginPct: 10 }), baseLtm);

    expect(result.bpsAdj).toBeCloseTo(7, 10);
    expect(result.newBps).toBeCloseTo(77, 10);
    expect(result.bpsChange).toBeCloseTo(7, 10);
    expect(result.mkRev).toBeCloseTo(4_620, 10);
    expect(result.txRev).toBe(0);
    expect(result.prodRev).toBe(0);
    expect(result.totRev).toBeCloseTo(4_620, 10);
    expect(result.chg).toBeCloseTo(420, 10);
    expect(result.revChangePct).toBeCloseTo(0.1, 10);
    expect(result.comp).toBe(0);
    expect(result.newNrBps).toBeCloseTo(54.5, 10);
    expect(result.newAllInER).toBeCloseTo(0.0217, 10);
    expect(result.approval).toBe("OK");
  });

  it("adds transaction fees and product revenue to total revenue", () => {
    const result = computeScenario(
      scenario({ txnFee: 0.05, p1: "Gross Billing 0.07%", p2: "Account Updater $1 per" }),
      baseLtm,
    );

    expect(result.txRev).toBeCloseTo(30, 10);
    expect(result.prodRev).toBeCloseTo(1_020, 10);
    expect(result.totRev).toBeCloseTo(4_200 + 30 + 1_020, 10);
  });

  it("flags OK (guardrails) when revenue drops but guardrails hold", () => {
    const result = computeScenario(scenario({ marginPct: -5 }), baseLtm);

    expect(result.chg).toBeLessThan(0);
    expect(result.newBps).toBeCloseTo(66.5, 10);
    expect(result.approval).toBe("OK (guardrails)");
  });

  it("requires manager approval when product revenue compensates too much of the markup cut", () => {
    const result = computeScenario(
      scenario({ marginPct: -20, p1: "Non-PCI (Standard $69.95)" }),
      baseLtm,
    );

    expect(result.comp).toBeGreaterThan(MAX_COMP);
    expect(result.approval).toBe("MGR APPROVAL");
  });

  it("requires VP approval when markup bps fall under the floor", () => {
    const result = computeScenario(scenario({ marginPct: -95 }), baseLtm);

    expect(result.newBps).toBeLessThan(8);
    expect(result.approval).toBe("VP APPROVAL");
  });

  it("requires VP approval when net revenue bps fall under the floor", () => {
    const thinNetRevenue: LTMAggregation = { ...baseLtm, nr: 100, nrBps: 1.67 };
    const result = computeScenario(scenario({ marginPct: -50 }), thinNetRevenue);

    expect(result.newNrBps).toBeLessThan(5);
    expect(result.approval).toBe("VP APPROVAL");
  });

  it("avoids dividing by zero when there is no volume or current revenue", () => {
    const empty = aggregateLTM([], 0);
    const result = computeScenario(scenario({ marginPct: 10, txnFee: 1 }), empty);

    expect(result.comp).toBe(0);
    expect(result.revChangePct).toBe(0);
    expect(result.newNrBps).toBe(0);
    expect(result.newAllInER).toBe(0);
    expect(result.approval).toBe("VP APPROVAL");
  });
});
