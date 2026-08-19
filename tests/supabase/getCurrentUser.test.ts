import { beforeEach, describe, expect, it, vi } from "vitest";

const { auth, currentUser } = vi.hoisted(() => ({ auth: vi.fn(), currentUser: vi.fn() }));

vi.mock("@clerk/nextjs/server", () => ({ auth, currentUser }));

import { getCurrentUser } from "@/lib/supabase/getCurrentUser";

beforeEach(() => {
  auth.mockReset();
  currentUser.mockReset();
});

describe("getCurrentUser", () => {
  it("returns null when nobody is signed in", async () => {
    auth.mockResolvedValue({ userId: null });

    await expect(getCurrentUser()).resolves.toBeNull();
    expect(currentUser).not.toHaveBeenCalled();
  });

  it("returns the primary email address and the metadata role", async () => {
    auth.mockResolvedValue({ userId: "user-1" });
    currentUser.mockResolvedValue({
      primaryEmailAddressId: "email-2",
      emailAddresses: [
        { id: "email-1", emailAddress: "old@example.com" },
        { id: "email-2", emailAddress: "primary@example.com" },
      ],
      publicMetadata: { role: "labs_admin" },
    });

    await expect(getCurrentUser()).resolves.toEqual({
      id: "user-1",
      email: "primary@example.com",
      role: "labs_admin",
    });
  });

  it("falls back to an empty email when no address matches the primary id", async () => {
    auth.mockResolvedValue({ userId: "user-1" });
    currentUser.mockResolvedValue({
      primaryEmailAddressId: "missing",
      emailAddresses: [{ id: "email-1", emailAddress: "old@example.com" }],
      publicMetadata: { role: "payfac_user" },
    });

    await expect(getCurrentUser()).resolves.toEqual({
      id: "user-1",
      email: "",
      role: "payfac_user",
    });
  });

  it("falls back to iso_user for unknown or non-string roles", async () => {
    auth.mockResolvedValue({ userId: "user-1" });
    currentUser.mockResolvedValue({
      primaryEmailAddressId: "email-1",
      emailAddresses: [{ id: "email-1", emailAddress: "user@example.com" }],
      publicMetadata: { role: "superuser" },
    });

    await expect(getCurrentUser()).resolves.toMatchObject({ role: "iso_user" });

    currentUser.mockResolvedValue({
      primaryEmailAddressId: "email-1",
      emailAddresses: [{ id: "email-1", emailAddress: "user@example.com" }],
      publicMetadata: { role: 42 },
    });

    await expect(getCurrentUser()).resolves.toMatchObject({ role: "iso_user" });
  });

  it("degrades to a minimal user when the Clerk profile lookup throws", async () => {
    auth.mockResolvedValue({ userId: "user-1" });
    currentUser.mockRejectedValue(new Error("clerk down"));

    await expect(getCurrentUser()).resolves.toEqual({
      id: "user-1",
      email: "",
      role: "iso_user",
    });
  });
});
