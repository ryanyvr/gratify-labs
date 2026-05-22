"use client";

import type { ReactNode } from "react";

import { PeriodPills } from "@/components/shell/PeriodPills";
import { AppSidebar } from "@/components/shell/Sidebar";
import { GuidedTourOverlay, TourButton } from "@/components/repricing/GuidedTour";

interface ShellChromeProps {
  children: ReactNode;
}

export function ShellChrome({ children }: ShellChromeProps) {
  return (
    <>
      {/* MDI icon font */}
      {/* eslint-disable-next-line @next/next/no-css-tags */}
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/@mdi/font@7.4.47/css/materialdesignicons.min.css"
      />

      <div className="flex h-screen overflow-hidden">
        <AppSidebar />

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {/* App bar */}
          <header className="flex h-[72px] shrink-0 items-center gap-5 border-b border-border bg-white px-8">
            <PeriodPills />
            <div className="flex-1" />

            <TourButton />

            {/* Tenant chip */}
            <div className="flex items-center gap-3 border-l border-border pl-5">
              <div className="text-right leading-tight">
                <div className="text-[14px] font-semibold text-gp-fg-1">Morgan Chen</div>
                <div className="text-[12px] text-gp-fg-3">Pricing Analyst</div>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gp-primary-25 text-[13px] font-semibold text-gp-primary">
                MC
              </div>
            </div>
          </header>

          {/* Content scroll area */}
          <div className="gp-scroll flex-1 overflow-y-auto">
            <div className="mx-auto max-w-[1320px] px-8 py-7 pb-16">{children}</div>
          </div>
        </div>
      </div>

      {/* Guided tour overlay (portal to body) */}
      <GuidedTourOverlay />
    </>
  );
}
