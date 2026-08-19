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

const originalEnv: Partial<Record<(typeof ENV_KEYS)[number], string | undefined>> = {};

beforeEach(() => {
  for (const key of ENV_KEYS) {
    originalEnv[key] = process.env[key];
  }
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://project.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "service-key";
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

describe("createClient (browser)", () => {
  it("uses the public URL and anon key", async () => {
    const { createClient: createBrowserClient } = await import("@/lib/supabase/client");

    expect(createBrowserClient()).toEqual({ marker: "supabase-client" });
    expect(createClient).toHaveBeenCalledWith("https://project.supabase.co", "anon-key");
  });
});

describe("createServiceRoleClient", () => {
  it("uses the public URL and the service role key", async () => {
    const { createServiceRoleClient } = await import("@/lib/supabase/server");

    expect(createServiceRoleClient()).toEqual({ marker: "supabase-client" });
    expect(createClient).toHaveBeenCalledWith("https://project.supabase.co", "service-key");
  });

  it("creates a fresh client on every call", async () => {
    const { createServiceRoleClient } = await import("@/lib/supabase/server");

    createServiceRoleClient();
    createServiceRoleClient();

    expect(createClient).toHaveBeenCalledTimes(2);
  });
});
