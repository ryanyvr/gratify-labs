"use client";

import { useMemo, useState } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency } from "@/lib/repricing/formatters";
import type { LTMAggregation, Scenario, ScenarioResult } from "@/lib/repricing/scenario";

interface NamedScenario extends Scenario {
  name: string;
}

interface EmailGeneratorProps {
  scenarios: NamedScenario[];
  results: Array<{ name: string; result: ScenarioResult }>;
  ltm: LTMAggregation;
}

function formatRate(value: number): string {
  return `${(value * 100).toFixed(3)}%`;
}

export function EmailGenerator({ scenarios, results, ltm }: EmailGeneratorProps) {
  const selectable = scenarios.filter((s) => s.name !== "Current");
  const [selectedName, setSelectedName] = useState(selectable[0]?.name ?? "Scenario A");
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const selectedScenario = scenarios.find((s) => s.name === selectedName);
  const currentResult = results.find((e) => e.name === "Current")?.result;
  const selectedResult = results.find((e) => e.name === selectedName)?.result;

  const emailText = useMemo(() => {
    if (!selectedScenario || !selectedResult || !currentResult) return "";
    const products = [selectedScenario.p1, selectedScenario.p2, selectedScenario.p3].filter(
      (p) => p !== "None",
    );
    const productsLine =
      products.length > 0 ? `  New Products Added: ${products.join("; ")}\n\n` : "\n";

    return `Hi [Merchant Contact],

Thank you for your business and talking with me today. Below is your current pricing and the new pricing we discussed.

CURRENT PRICING
  Effective Rate: ${formatRate(currentResult.newAllInER)}
  LTM Processing Volume: ${formatCurrency(ltm.vol)}

NEW PRICING
  New Effective Rate: ${formatRate(selectedResult.newAllInER)}
${productsLine}Please let me know if you have any questions or would like to discuss.

Best regards,
[Your Name]`;
  }, [currentResult, ltm.vol, selectedResult, selectedScenario]);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(emailText);
      setCopied(true);
      setCopyFailed(false);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy email to clipboard", error);
      setCopied(false);
      setCopyFailed(true);
      window.setTimeout(() => setCopyFailed(false), 2000);
    }
  };

  return (
    <div data-tour-id="email-body" className="rounded-xl border border-border bg-white">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <span className="text-[14px] font-semibold text-gp-fg-1">Draft email</span>
        <div className="flex items-center gap-3">
          <label className="text-[12px] font-medium text-gp-fg-3">Scenario</label>
          <Select value={selectedName} onValueChange={setSelectedName}>
            <SelectTrigger className="h-8 w-[180px] text-[13px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {selectable.map((s) => (
                <SelectItem key={s.name} value={s.name}>{s.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <button
            type="button"
            onClick={onCopy}
            className="inline-flex h-8 items-center gap-2 rounded-lg border-[1.5px] border-gp-primary bg-gp-primary px-3 text-[12px] font-semibold tracking-[0.24px] text-white shadow-[var(--gp-shadow-btn)] hover:bg-[#015FD9]"
          >
            <i className="mdi mdi-content-copy" />
            {copied ? "Copied!" : copyFailed ? "Copy failed" : "Copy to clipboard"}
          </button>
        </div>
      </div>
      <div className="p-5">
        <pre className="whitespace-pre-wrap rounded-lg border border-border bg-gp-greyscale-25 p-5 font-mono text-[13px] leading-[1.7] text-gp-fg-1">
          {emailText}
        </pre>
      </div>
    </div>
  );
}
