"use client";

import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const tabs = [
  { label: "Portfolio", href: "/re-pricing/dashboard" },
  { label: "Partners", href: "/re-pricing/partners" },
];

export function SubTabs() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="mb-6 flex gap-1 border-b border-border">
      {tabs.map((tab) => {
        const isActive = pathname === tab.href || pathname.startsWith(tab.href + "/");

        return (
          <button
            key={tab.href}
            type="button"
            onClick={() => router.push(tab.href)}
            className={cn(
              "-mb-px mr-5 border-b-2 pb-2.5 pt-2.5 text-[14px] font-medium",
              isActive
                ? "border-gp-primary text-gp-primary"
                : "border-transparent text-gp-fg-3 hover:text-gp-fg-1",
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
