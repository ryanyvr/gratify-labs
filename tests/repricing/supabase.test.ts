import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { createClient } = vi.hoisted(() => ({
  createClient: vi.fn(() => ({ marker: "supabase-client" })),
}));

vi.mock("@supabase/supabase-js", () => ({ createClient }));

const ENV_KEYS = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
] as const;

type SupabaseModule = typeof import("@/lib/repricing/supabase");

async function loadModule(): Promise<SupabaseModule> {
  vi.resetModules();
  return import("@/lib/repricing/supabase");
}

const originalEnv: Partial<Record<(typeof ENV_KEYS)[number], string | undefined>> = {};

beforeEach(() => {
  for (const key of ENV_KEYS) {
    originalEnv[key] = process.env[key];
    delete process.env[key];
  }
  createClient.mockClear();
});

afterEach(() => {
  for (const key of ENV_KEYS) {
    if (originalEnv[key] === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = originalEnv[key];
    }
  }
});

describe("assertNoSupabaseError", () => {
  it("does nothing when there is no error", async () => {
    const { assertNoSupabaseError } = await loadModule();
    expect(() => assertNoSupabaseError(null, "ctx")).not.toThrow();
  });

  it("joins message, details and hint into the thrown message", async () => {
    const { assertNoSupabaseError } = await loadModule();
    const error = { message: "boom", details: "row 3", hint: "check RLS" };

    expect(() => assertNoSupabaseError(error, "getThing")).toThrowError(
      "getThing: boom — row 3 — check RLS",
    );
  });

  it("skips blank fields and preserves the error as the cause", async () => {
    const mod: SupabaseModule = await loadModule();
    const error = { message: "boom", details: null, hint: null };

    try {
      mod.assertNoSupabaseError(error, "getThing");
      expect.unreachable("expected assertNoSupabaseError to throw");
    } catch (thrown) {
      expect(thrown).toBeInstanceOf(Error);
      expect((thrown as Error).message).toBe("getThing: boom");
      expect((thrown as Error).cause).toBe(error);
    }
  });

  it("falls back to the error code when no text fields are present", async () => {
    const { assertNoSupabaseError } = await loadModule();

    expect(() => assertNoSupabaseError({ code: "PGRST116" }, "getThing")).toThrowError(
      "getThing: PGRST116",
    );
  });

  it("falls back to 'unknown error' when the error is empty", async () => {
    const { assertNoSupabaseError } = await loadModule();

    expect(() => assertNoSupabaseError({}, "getThing")).toThrowError("getThing: unknown error");
  });
});

describe("getRepricingSupabase", () => {
  it("prefers the service role key", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = " https://project.supabase.co ";
    process.env.SUPABASE_SERVICE_ROLE_KEY = " service-key ";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";

    const { getRepricingSupabase } = await loadModule();
    getRepricingSupabase();

    expect(createClient).toHaveBeenCalledWith("https://project.supabase.co", "service-key");
  });

  it("falls back to the anon key when the service role key is empty", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://project.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "   ";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";

    const { getRepricingSupabase } = await loadModule();
    getRepricingSupabase();

    expect(createClient).toHaveBeenCalledWith("https://project.supabase.co", "anon-key");
  });

  it("caches the client across calls", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://project.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";

    const { getRepricingSupabase } = await loadModule();
    const first = getRepricingSupabase();
    const second = getRepricingSupabase();

    expect(second).toBe(first);
    expect(createClient).toHaveBeenCalledTimes(1);
  });

  it("lists every missing variable when nothing is configured", async () => {
    const { getRepricingSupabase } = await loadModule();

    expect(() => getRepricingSupabase()).toThrowError(
      /NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY\)/,
    );
  });

  it("treats whitespace-only keys as missing", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://project.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "   ";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "   ";

    const { getRepricingSupabase } = await loadModule();

    expect(() => getRepricingSupabase()).toThrowError(
      /\(SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_ANON_KEY\)/,
    );
    expect(createClient).not.toHaveBeenCalled();
  });

  it("throws when only the URL is missing", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";

    const { getRepricingSupabase } = await loadModule();

    expect(() => getRepricingSupabase()).toThrowError(/\(NEXT_PUBLIC_SUPABASE_URL\)/);
  });
});
