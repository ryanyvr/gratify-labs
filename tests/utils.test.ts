import { describe, expect, it } from "vitest";

import { cn } from "@/lib/utils";

describe("cn", () => {
  it("joins class names and drops falsy values", () => {
    expect(cn("px-2", undefined, false && "hidden", "text-sm")).toBe("px-2 text-sm");
  });

  it("supports arrays and conditional objects", () => {
    expect(cn(["flex", "gap-2"], { hidden: false, "items-center": true })).toBe(
      "flex gap-2 items-center",
    );
  });

  it("lets the last conflicting tailwind class win", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });

  it("returns an empty string when given nothing", () => {
    expect(cn()).toBe("");
  });
});
