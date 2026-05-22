import { cn } from "@/lib/utils";

interface KPICardProps {
  label: string;
  value: string;
  valueClassName?: string;
  subtitle?: string;
  subtitleClassName?: string;
  /** Optional suffix text rendered smaller inside the value, e.g. "/ 12" */
  valueSuffix?: string;
}

export function KPICard({
  label,
  value,
  valueClassName,
  subtitle,
  subtitleClassName,
  valueSuffix,
}: KPICardProps) {
  return (
    <div className="rounded-xl border border-border bg-white px-[18px] py-4">
      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-gp-fg-3">
        {label}
      </div>
      <div className={cn("mt-1.5 text-[24px] font-semibold leading-[1.1] tabular-nums text-gp-fg-1", valueClassName)}>
        {value}
        {valueSuffix && (
          <span className="text-[14px] font-semibold text-gp-fg-3">{valueSuffix}</span>
        )}
      </div>
      {subtitle && (
        <div className={cn("mt-1 text-[12px] text-gp-fg-3", subtitleClassName)}>{subtitle}</div>
      )}
    </div>
  );
}
