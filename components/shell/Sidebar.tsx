"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton, useAuth } from "@clerk/nextjs";
import { cn } from "@/lib/utils";

const navItems = [
  {
    group: "Workspace",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: "mdi-view-dashboard-outline" },
      { label: "Rate Review", href: "/re-pricing/dashboard", icon: "mdi-chart-line" },
      { label: "Merchants", href: "#", icon: "mdi-store-outline", disabled: true },
      { label: "Statements", href: "#", icon: "mdi-file-document-outline", disabled: true },
    ],
  },
  {
    group: "Account",
    items: [
      { label: "Settings", href: "#", icon: "mdi-cog-outline", disabled: true },
    ],
  },
];

export function AppSidebar() {
  const { isSignedIn } = useAuth();
  const pathname = usePathname();

  if (!isSignedIn) return null;

  return (
    <aside className="flex w-[240px] shrink-0 flex-col border-r border-border bg-white">
      {/* Brand */}
      <div className="flex h-[72px] items-center border-b border-border px-5">
        <img
          src="https://cdn.prod.website-files.com/68a8894d1825fae84cef756c/68a88a91a869822cd1e2c5dd_Blue%20logo%20-%20no%20background-p-500.png"
          alt="GratifyPay"
          className="h-6"
        />
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto p-3">
        {navItems.map((group) => (
          <div key={group.group}>
            <div className="px-3 pb-1.5 pt-4 text-[12px] font-semibold uppercase tracking-[0.08em] text-gp-fg-4">
              {group.group}
            </div>
            {group.items.map((item) => {
              const isActive =
                item.href === "/re-pricing/dashboard"
                  ? pathname.startsWith("/re-pricing")
                  : pathname === item.href || pathname.startsWith(item.href + "/");

              return (
                <Link
                  key={item.label}
                  href={item.disabled ? "#" : item.href}
                  onClick={item.disabled ? (e) => e.preventDefault() : undefined}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg border border-transparent px-3 py-[9px] text-[14px] font-medium tracking-[0.02em] transition-colors",
                    isActive
                      ? "border-border bg-white text-gp-fg-1"
                      : "text-gp-fg-2 hover:bg-gp-primary-0 hover:text-gp-fg-1",
                    item.disabled && "cursor-default opacity-50",
                  )}
                >
                  <i
                    className={cn(
                      "mdi text-[18px]",
                      item.icon,
                      isActive ? "text-gp-primary" : "text-gp-fg-4",
                    )}
                  />
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom */}
      <div className="border-t border-border p-3">
        <div className="mb-1 flex items-center gap-2.5 rounded-lg px-3 py-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-gp-primary-25 text-gp-primary">
            <i className="mdi mdi-domain text-[16px]" />
          </div>
          <span className="flex-1 text-[13px] font-semibold text-gp-fg-1">GratifyPay</span>
        </div>
        <div className="flex items-center gap-3 px-3 py-2">
          <UserButton />
          <span className="text-[13px] text-gp-fg-3">Prospect Demo</span>
        </div>
      </div>
    </aside>
  );
}
