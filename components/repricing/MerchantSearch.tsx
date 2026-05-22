"use client";

import { useMemo, useState } from "react";

import { MerchantTable } from "./MerchantTable";
import type { PortfolioMerchant } from "@/lib/repricing/types";

interface MerchantSearchProps {
  data: PortfolioMerchant[];
  title?: string;
}

export function MerchantSearch({ data, title }: MerchantSearchProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!query) return data;
    const q = query.toLowerCase();
    return data.filter(
      (m) =>
        m.merchant_name.toLowerCase().includes(q) ||
        m.partner_name.toLowerCase().includes(q) ||
        (m.mcc?.toString() ?? "").includes(q),
    );
  }, [data, query]);

  const label = title ?? `All merchants · ${filtered.length}`;

  return (
    <div className="rounded-xl border border-border bg-white">
      {/* Table head with search */}
      <div className="flex items-center gap-3 border-b border-border px-5 py-3.5">
        <span className="flex-1 text-[14px] font-semibold text-gp-fg-1">{label}</span>
        <div className="flex min-w-[260px] items-center gap-2 rounded-md border border-border bg-white px-3 py-0 focus-within:border-gp-primary focus-within:ring-[3px] focus-within:ring-gp-primary-0">
          <i className="mdi mdi-magnify text-[16px] text-gp-fg-4" />
          <input
            type="text"
            placeholder="Search merchants…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-9 flex-1 border-none bg-transparent text-[13px] text-gp-fg-1 outline-none placeholder:text-gp-fg-3"
          />
        </div>
      </div>

      {/* Table body */}
      <MerchantTable data={filtered} embedded />
    </div>
  );
}
