import { beforeEach, describe, expect, it, vi } from "vitest";

const { getCurrentUser, maybeSingle, createServiceRoleClient } = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  maybeSingle: vi.fn(),
  createServiceRoleClient: vi.fn(),
}));

vi.mock("@/lib/supabase/getCurrentUser", () => ({ getCurrentUser }));
vi.mock("@/lib/supabase/server", () => ({ createServiceRoleClient }));

import { checkFeatureAccess, getUserRole, requireRole } from "@/lib/rbac";

type Call = { method: string; args: unknown[] };

function stubFeatureFlagQuery(): Call[] {
  const calls: Call[] = [];
  const builder: Record<string, unknown> = { maybeSingle };
  for (const method of ["select", "eq"]) {
    builder[method] = (...args: unknown[]) => {
      calls.push({ method, args });
      return builder;
    };
  }
  createServiceRoleClient.mockReturnValue({
    from: (table: string) => {
      calls.push({ method: "from", args: [table] });
      return builder;
    },
  });
  return calls;
}

beforeEach(() => {
  getCurrentUser.mockReset();
  maybeSingle.mockReset();
  createServiceRoleClient.mockReset();
});

describe("requireRole", () => {
  it("is true only when the role is listed", () => {
    expect(requireRole(["labs_admin", "iso_user"], "iso_user")).toBe(true);
    expect(requireRole(["labs_admin"], "iso_user")).toBe(false);
    expect(requireRole([], "labs_admin")).toBe(false);
  });
});

describe("getUserRole", () => {
  it("returns the signed-in user's role", async () => {
    getCurrentUser.mockResolvedValue({ id: "user-1", email: "", role: "labs_admin" });
    await expect(getUserRole("user-1")).resolves.toBe("labs_admin");
  });

  it("defaults to iso_user when there is no signed-in user", async () => {
    getCurrentUser.mockResolvedValue(null);
    await expect(getUserRole("user-1")).resolves.toBe("iso_user");
  });

  it("defaults to iso_user when asked about a different user", async () => {
    getCurrentUser.mockResolvedValue({ id: "user-2", email: "", role: "labs_admin" });
    await expect(getUserRole("user-1")).resolves.toBe("iso_user");
  });

  it("defaults to iso_user when the user has no role", async () => {
    getCurrentUser.mockResolvedValue({ id: "user-1", email: "", role: null });
    await expect(getUserRole("user-1")).resolves.toBe("iso_user");
  });
});

describe("checkFeatureAccess", () => {
  it("queries only enabled flags for the requested slug", async () => {
    const calls = stubFeatureFlagQuery();
    maybeSingle.mockResolvedValue({
      data: { allowed_roles: ["labs_admin"], allowed_user_ids: [], enabled: true },
      error: null,
    });

    await checkFeatureAccess("re-pricing", "labs_admin", "user-1");

    expect(calls).toContainEqual({ method: "from", args: ["feature_flags"] });
    expect(calls).toContainEqual({ method: "eq", args: ["feature_slug", "re-pricing"] });
    expect(calls).toContainEqual({ method: "eq", args: ["enabled", true] });
  });

  it("grants access to an explicitly allowed user regardless of role", async () => {
    stubFeatureFlagQuery();
    maybeSingle.mockResolvedValue({
      data: { allowed_roles: ["labs_admin"], allowed_user_ids: ["user-1"], enabled: true },
      error: null,
    });

    await expect(checkFeatureAccess("re-pricing", "iso_user", "user-1")).resolves.toBe(true);
  });

  it("grants access when the role is allowed", async () => {
    stubFeatureFlagQuery();
    maybeSingle.mockResolvedValue({
      data: { allowed_roles: ["iso_user"], allowed_user_ids: null, enabled: true },
      error: null,
    });

    await expect(checkFeatureAccess("re-pricing", "iso_user", "user-1")).resolves.toBe(true);
  });

  it("denies access when neither the user nor the role is allowed", async () => {
    stubFeatureFlagQuery();
    maybeSingle.mockResolvedValue({
      data: { allowed_roles: ["labs_admin"], allowed_user_ids: ["user-9"], enabled: true },
      error: null,
    });

    await expect(checkFeatureAccess("re-pricing", "iso_user", "user-1")).resolves.toBe(false);
  });

  it("denies access when the flag lists no roles or users", async () => {
    stubFeatureFlagQuery();
    maybeSingle.mockResolvedValue({
      data: { allowed_roles: null, allowed_user_ids: null, enabled: true },
      error: null,
    });

    await expect(checkFeatureAccess("re-pricing", "labs_admin", "user-1")).resolves.toBe(false);
  });

  it("denies access when the flag is missing or the query fails", async () => {
    stubFeatureFlagQuery();
    maybeSingle.mockResolvedValueOnce({ data: null, error: null });
    await expect(checkFeatureAccess("missing", "labs_admin", "user-1")).resolves.toBe(false);

    maybeSingle.mockResolvedValueOnce({ data: null, error: { message: "boom" } });
    await expect(checkFeatureAccess("re-pricing", "labs_admin", "user-1")).resolves.toBe(false);
  });
});
