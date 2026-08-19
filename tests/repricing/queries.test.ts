import { beforeEach, describe, expect, it, vi } from "vitest";

const { getRepricingSupabase } = vi.hoisted(() => ({ getRepricingSupabase: vi.fn() }));

vi.mock("@/lib/repricing/supabase", async () => {
  const actual = await vi.importActual<typeof import("@/lib/repricing/supabase")>(
    "@/lib/repricing/supabase",
  );
  return { ...actual, getRepricingSupabase };
});

import {
  getMerchantFeeDecomp,
  getMerchantMonthly,
  getMerchantNetworkFees,
  getPartnerMerchants,
  getPartnerSummary,
  getPartnerTargetBps,
  getPortfolioMonthly,
  getPortfolioSummary,
} from "@/lib/repricing/queries";

const ORG_ID = "00000000-0000-0000-0000-000000000001";

type Call = { method: string; args: unknown[] };
type Result = { data: unknown; error: unknown };

/** Chainable PostgREST stub: records every call and resolves to the queued result. */
function createSupabaseStub(results: Result[]) {
  const calls: Call[] = [];
  const queue = [...results];

  const builder: Record<string, unknown> = {};
  const record = (method: string) => (...args: unknown[]) => {
    calls.push({ method, args });
    return builder;
  };

  for (const method of ["select", "eq", "is", "order"]) {
    builder[method] = record(method);
  }
  builder.maybeSingle = (...args: unknown[]) => {
    calls.push({ method: "maybeSingle", args });
    return Promise.resolve(queue.shift() ?? { data: null, error: null });
  };
  builder.then = (
    resolve: (value: Result) => unknown,
    reject?: (reason: unknown) => unknown,
  ) => Promise.resolve(queue.shift() ?? { data: null, error: null }).then(resolve, reject);

  const client = {
    from: (table: string) => {
      calls.push({ method: "from", args: [table] });
      return builder;
    },
  };

  getRepricingSupabase.mockReturnValue(client);
  return calls;
}

function tableOf(calls: Call[], index = 0): string {
  return calls.filter((call) => call.method === "from")[index].args[0] as string;
}

beforeEach(() => {
  getRepricingSupabase.mockReset();
});

describe("simple list queries", () => {
  const cases = [
    { name: "getPortfolioSummary", run: () => getPortfolioSummary(), table: "mv_portfolio_summary" },
    { name: "getPartnerSummary", run: () => getPartnerSummary(), table: "mv_partner_summary" },
    { name: "getMerchantMonthly", run: () => getMerchantMonthly("m-1"), table: "mv_monthly_summary" },
    {
      name: "getMerchantFeeDecomp",
      run: () => getMerchantFeeDecomp("m-1"),
      table: "mv_fee_decomposition",
    },
    {
      name: "getMerchantNetworkFees",
      run: () => getMerchantNetworkFees("m-1"),
      table: "mv_network_fee_summary",
    },
    {
      name: "getPartnerMerchants",
      run: () => getPartnerMerchants("Acme"),
      table: "mv_portfolio_summary",
    },
  ];

  for (const testCase of cases) {
    it(`${testCase.name} reads ${testCase.table} scoped to the org`, async () => {
      const rows = [{ merchant_id: "m-1" }];
      const calls = createSupabaseStub([{ data: rows, error: null }]);

      await expect(testCase.run()).resolves.toEqual(rows);
      expect(tableOf(calls)).toBe(testCase.table);
      expect(calls).toContainEqual({ method: "eq", args: ["org_id", ORG_ID] });
    });

    it(`${testCase.name} returns an empty array when data is null`, async () => {
      createSupabaseStub([{ data: null, error: null }]);
      await expect(testCase.run()).resolves.toEqual([]);
    });

    it(`${testCase.name} throws with the query context on error`, async () => {
      createSupabaseStub([{ data: null, error: { message: "denied" } }]);
      await expect(testCase.run()).rejects.toThrowError(`${testCase.name}: denied`);
    });
  }

  it("getMerchantMonthly filters by merchant id", async () => {
    const calls = createSupabaseStub([{ data: [], error: null }]);
    await getMerchantMonthly("m-42");
    expect(calls).toContainEqual({ method: "eq", args: ["merchant_id", "m-42"] });
  });

  it("getPartnerMerchants filters by partner name", async () => {
    const calls = createSupabaseStub([{ data: [], error: null }]);
    await getPartnerMerchants("Acme");
    expect(calls).toContainEqual({ method: "eq", args: ["partner_name", "Acme"] });
  });
});

describe("getPortfolioMonthly", () => {
  it("aggregates rows per month, sorts ascending and derives markup bps", async () => {
    createSupabaseStub([
      {
        data: [
          { month: "2025-02", volume: 100, markup: 1 },
          { month: "2025-01", volume: "200", markup: "4" },
          { month: "2025-02", volume: 300, markup: 3 },
        ],
        error: null,
      },
    ]);

    await expect(getPortfolioMonthly()).resolves.toEqual([
      { month: "2025-01", volume: 200, markup_bps: 200 },
      { month: "2025-02", volume: 400, markup_bps: 100 },
    ]);
  });

  it("reports zero bps for a month with no volume", async () => {
    createSupabaseStub([{ data: [{ month: "2025-01", volume: 0, markup: 5 }], error: null }]);

    await expect(getPortfolioMonthly()).resolves.toEqual([
      { month: "2025-01", volume: 0, markup_bps: 0 },
    ]);
  });

  it("returns an empty series when data is null", async () => {
    createSupabaseStub([{ data: null, error: null }]);
    await expect(getPortfolioMonthly()).resolves.toEqual([]);
  });

  it("throws on error", async () => {
    createSupabaseStub([{ data: null, error: { message: "boom" } }]);
    await expect(getPortfolioMonthly()).rejects.toThrowError("getPortfolioMonthly: boom");
  });
});

describe("getPartnerTargetBps", () => {
  it("returns the MCC-specific target when one exists", async () => {
    const calls = createSupabaseStub([{ data: { target_bps: "72" }, error: null }]);

    await expect(getPartnerTargetBps("Acme", 5812)).resolves.toBe(72);
    expect(calls).toContainEqual({ method: "eq", args: ["mcc", 5812] });
    expect(calls.filter((call) => call.method === "from")).toHaveLength(1);
  });

  it("matches the null-MCC row directly when mcc is null", async () => {
    const calls = createSupabaseStub([{ data: { target_bps: 65 }, error: null }]);

    await expect(getPartnerTargetBps("Acme", null)).resolves.toBe(65);
    expect(calls).toContainEqual({ method: "is", args: ["mcc", null] });
  });

  it("falls back to the partner default when the MCC row is missing", async () => {
    const calls = createSupabaseStub([
      { data: null, error: null },
      { data: { target_bps: 60 }, error: null },
    ]);

    await expect(getPartnerTargetBps("Acme", 5812)).resolves.toBe(60);
    expect(calls.filter((call) => call.method === "from")).toHaveLength(2);
    expect(calls).toContainEqual({ method: "is", args: ["mcc", null] });
  });

  it("falls back when the MCC row has a null target", async () => {
    createSupabaseStub([
      { data: { target_bps: null }, error: null },
      { data: { target_bps: 55 }, error: null },
    ]);

    await expect(getPartnerTargetBps("Acme", 5812)).resolves.toBe(55);
  });

  it("returns null when neither row provides a target", async () => {
    createSupabaseStub([
      { data: null, error: null },
      { data: { target_bps: null }, error: null },
    ]);

    await expect(getPartnerTargetBps("Acme", 5812)).resolves.toBeNull();
  });

  it("throws when the exact lookup fails", async () => {
    createSupabaseStub([{ data: null, error: { message: "no access" } }]);

    await expect(getPartnerTargetBps("Acme", 5812)).rejects.toThrowError(
      "getPartnerTargetBps (exact): no access",
    );
  });

  it("throws when the fallback lookup fails", async () => {
    createSupabaseStub([
      { data: null, error: null },
      { data: null, error: { message: "no access" } },
    ]);

    await expect(getPartnerTargetBps("Acme", 5812)).rejects.toThrowError(
      "getPartnerTargetBps (fallback): no access",
    );
  });
});
