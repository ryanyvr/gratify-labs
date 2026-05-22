"use client";

import { cn } from "@/lib/utils";
import { usePeriod, type Period } from "./PeriodContext";

const segments: { label: string; value: Period }[] = [
  { label: "3M", value: 3 },
  { label: "6M", value: 6 },
  { label: "LTM", value: 12 },
  { label: "All", value: 0 },
];

export function PeriodPills() {
  const { period, setPeriod } = usePeriod();

  return (
    <div className="seg-group">
      {segments.map((seg) => (
        <button
          key={seg.value}
          type="button"
          onClick={() => setPeriod(seg.value)}
          className={cn("seg", period === seg.value && "active")}
        >
          {seg.label}
        </button>
      ))}
    </div>
  );
}
