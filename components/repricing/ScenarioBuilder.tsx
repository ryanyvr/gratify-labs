"use client";

import { formatBPS, formatCurrency, formatPercent } from "@/lib/repricing/formatters";
import { PRODUCTS, type Scenario, type ScenarioResult } from "@/lib/repricing/scenario";
import { cn } from "@/lib/utils";

interface ScenarioBuilderProps {
  targetBps: number | null;
  scenarios: Record<EditableScenarioKey, Scenario>;
  results: Record<ScenarioKey, ScenarioResult>;
  onScenarioChange: (key: EditableScenarioKey, field: keyof Scenario, value: string | number) => void;
}

type ScenarioKey = "current" | "scenarioA" | "scenarioB" | "scenarioC" | "counter";
type EditableScenarioKey = Exclude<ScenarioKey, "current">;

const COLUMNS: Array<{ key: ScenarioKey; label: string }> = [
  { key: "current", label: "Current" },
  { key: "scenarioA", label: "Scenario A" },
  { key: "scenarioB", label: "Scenario B" },
  { key: "scenarioC", label: "Scenario C" },
  { key: "counter", label: "Counter" },
];

const EDITABLE_KEYS = ["scenarioA", "scenarioB", "scenarioC", "counter"] as const;

const COL_SPAN = COLUMNS.length + 1;

function signClass(value: number): string {
  if (value > 0) return "pos";
  if (value < 0) return "neg";
  return "";
}

function approvalClass(key: ScenarioKey, approval: ScenarioResult["approval"]): string {
  if (key === "current") return "ap-baseline";
  if (approval === "VP APPROVAL") return "ap-vp";
  if (approval === "MGR APPROVAL") return "ap-mgr";
  return "ap-ok";
}

function approvalLabel(key: ScenarioKey, approval: ScenarioResult["approval"]): string {
  if (key === "current") return "Baseline";
  if (approval === "OK" || approval === "OK (guardrails)") return "Auto-approved";
  return approval;
}

function SectionRow({ label }: { label: string }) {
  return (
    <tr className="sr">
      <td colSpan={COL_SPAN}>{label}</td>
    </tr>
  );
}

export function ScenarioBuilder({ targetBps, scenarios, results, onScenarioChange }: ScenarioBuilderProps) {
  return (
    <div className="rounded-xl border border-border bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
        <span className="text-[14px] font-semibold text-gp-fg-1">Scenario builder</span>
        <span className="text-[13px] text-gp-fg-3">Edit yellow cells to model scenarios</span>
      </div>
      <div className="sc-table-wrap p-5">
        <table className="sc-table">
          <thead>
            <tr>
              <th aria-hidden="true" />
              {COLUMNS.map((column) => (
                <th
                  key={column.key}
                  className={cn("sh", column.key === "current" && "cur")}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <SectionRow label="Inputs" />

            <tr>
              <td>Margin adjustment (%)</td>
              <td>—</td>
              {EDITABLE_KEYS.map((key) => (
                <td key={key} className="ic">
                  <input
                    type="number"
                    value={scenarios[key].marginPct}
                    onChange={(event) =>
                      onScenarioChange(key, "marginPct", Number(event.target.value || 0))
                    }
                  />
                </td>
              ))}
            </tr>

            <tr>
              <td>Per-txn fee ($)</td>
              <td>—</td>
              {EDITABLE_KEYS.map((key) => (
                <td key={key} className="ic">
                  <input
                    type="number"
                    step="0.01"
                    value={scenarios[key].txnFee}
                    onChange={(event) =>
                      onScenarioChange(key, "txnFee", Number(event.target.value || 0))
                    }
                  />
                </td>
              ))}
            </tr>

            {(["p1", "p2", "p3"] as const).map((slot, index) => (
              <tr key={slot}>
                <td>{`Product ${index + 1}`}</td>
                <td>None</td>
                {EDITABLE_KEYS.map((key) => (
                  <td key={key} className="ic">
                    <select
                      value={scenarios[key][slot]}
                      onChange={(event) => onScenarioChange(key, slot, event.target.value)}
                    >
                      {PRODUCTS.map((product) => (
                        <option key={product.name} value={product.name}>
                          {product.label}
                        </option>
                      ))}
                    </select>
                  </td>
                ))}
              </tr>
            ))}

            <SectionRow label="Calculated outputs" />

            <tr>
              <td>New effective rate</td>
              {COLUMNS.map((column) => (
                <td key={column.key}>{formatPercent(results[column.key].newAllInER)}</td>
              ))}
            </tr>

            <tr>
              <td>BPS change</td>
              {COLUMNS.map((column) => (
                <td key={column.key} className={signClass(results[column.key].bpsChange)}>
                  {formatBPS(results[column.key].bpsChange)}
                </td>
              ))}
            </tr>

            <tr>
              <td>FS revenue from markup ($)</td>
              {COLUMNS.map((column) => (
                <td key={column.key}>{formatCurrency(results[column.key].mkRev)}</td>
              ))}
            </tr>

            <tr>
              <td>FS revenue from per-txn ($)</td>
              {COLUMNS.map((column) => (
                <td key={column.key}>{formatCurrency(results[column.key].txRev)}</td>
              ))}
            </tr>

            <tr>
              <td>Total product revenue</td>
              {COLUMNS.map((column) => (
                <td key={column.key}>{formatCurrency(results[column.key].prodRev)}</td>
              ))}
            </tr>

            <tr className="hl em">
              <td>Total FS revenue</td>
              {COLUMNS.map((column) => (
                <td key={column.key}>{formatCurrency(results[column.key].totRev)}</td>
              ))}
            </tr>

            <tr>
              <td>Revenue change ($)</td>
              {COLUMNS.map((column) => (
                <td key={column.key} className={signClass(results[column.key].chg)}>
                  {formatCurrency(results[column.key].chg)}
                </td>
              ))}
            </tr>

            <tr>
              <td>Revenue change (%)</td>
              {COLUMNS.map((column) => (
                <td key={column.key} className={signClass(results[column.key].revChangePct)}>
                  {formatPercent(results[column.key].revChangePct)}
                </td>
              ))}
            </tr>

            <tr>
              <td>Margin compression</td>
              {COLUMNS.map((column) => (
                <td key={column.key}>{formatPercent(results[column.key].comp)}</td>
              ))}
            </tr>

            <tr>
              <td>Target net rev BPS</td>
              {COLUMNS.map((column) => (
                <td key={column.key} className="muted">
                  {formatBPS(targetBps ?? 0)}
                </td>
              ))}
            </tr>

            <tr>
              <td>New net rev BPS</td>
              {COLUMNS.map((column) => (
                <td key={column.key}>{formatBPS(results[column.key].newNrBps)}</td>
              ))}
            </tr>

            <tr>
              <td>Gap to target</td>
              {COLUMNS.map((column) => {
                const gap = results[column.key].newNrBps - (targetBps ?? 0);
                return (
                  <td key={column.key} className={signClass(gap)}>
                    {formatBPS(gap)}
                  </td>
                );
              })}
            </tr>

            <tr className="em">
              <td>Approval</td>
              {COLUMNS.map((column) => (
                <td
                  key={column.key}
                  className={approvalClass(column.key, results[column.key].approval)}
                >
                  {approvalLabel(column.key, results[column.key].approval)}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
