import type { ReactNode } from "react";
import Link from "next/link";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backHref?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, subtitle, backHref, actions }: PageHeaderProps) {
  return (
    <div className="mb-6 flex items-end justify-between gap-6">
      <div>
        {backHref && (
          <Link
            href={backHref}
            className="mb-4 inline-flex items-center gap-1 text-[13px] font-medium text-gp-primary hover:underline"
          >
            <i className="mdi mdi-arrow-left" style={{ verticalAlign: "-2px" }} />
            Back to portfolio
          </Link>
        )}
        <h1 className="text-[22px] font-semibold text-gp-fg-1">{title}</h1>
        {subtitle && (
          <p className="mt-0.5 text-[13px] tracking-[0.2px] text-gp-fg-3">{subtitle}</p>
        )}
      </div>
      {actions && <div>{actions}</div>}
    </div>
  );
}
