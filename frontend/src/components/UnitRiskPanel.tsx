"use client";

import { useMemo, useRef, useState } from "react";
import { Download, FileText, Search } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { useRole } from "@/lib/role-context";
import { filterUnits } from "@/lib/filter-by-role";
import { exportUnitsCsv, exportUnitsPdf } from "@/lib/export-units";
import { riskBgClass } from "@/lib/theme";
import type { UnitRisk } from "@/lib/api";

interface UnitRiskPanelProps {
  units: UnitRisk[];
}

export function UnitRiskPanel({ units }: UnitRiskPanelProps) {
  const [query, setQuery] = useState("");
  const { propertyId } = useRole();
  const highlightRef = useRef<HTMLTableRowElement>(null);

  const filtered = useMemo(
    () => filterUnits(units, query, propertyId),
    [units, query, propertyId]
  );

  const display = filtered.slice(0, 20);

  function jumpToFirst() {
    if (display.length === 0) return;
    highlightRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  return (
    <GlassCard>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-sm font-semibold tracking-wide text-[#F8FAFC]">
          Unit Risk Registry · Search & Export
        </h2>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => exportUnitsCsv(filtered.length ? filtered : units)}
            className="flex items-center gap-1.5 rounded-lg border border-[#1F2430] px-3 py-1.5 text-xs text-[#94A3B8] hover:text-[#F8FAFC]"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => exportUnitsPdf(filtered.length ? filtered : units)}
            className="flex items-center gap-1.5 rounded-lg border border-[#8B5CF6]/40 bg-[#8B5CF6]/10 px-3 py-1.5 text-xs text-[#8B5CF6]"
          >
            <FileText className="h-3.5 w-3.5" /> Export PDF
          </button>
        </div>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && jumpToFirst()}
          placeholder="Search U-305, Building B, PROP-002, HVAC…"
          className="w-full rounded-lg border border-[#1F2430] bg-[#08090D] py-2.5 pl-10 pr-4 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#8B5CF6]/50 focus:outline-none"
        />
      </div>
      <p className="mb-3 text-[10px] text-[#94A3B8]">
        {filtered.length} match{filtered.length !== 1 ? "es" : ""} · Press Enter to jump to first
      </p>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#1F2430] text-left text-[10px] font-medium uppercase tracking-wider text-[#94A3B8]">
              <th className="pb-3 pr-4">Unit</th>
              <th className="pb-3 pr-4">Building</th>
              <th className="pb-3 pr-4">Predicted</th>
              <th className="pb-3 text-right">Risk</th>
            </tr>
          </thead>
          <tbody>
            {display.map((u, i) => (
              <tr
                key={u.unit_id}
                ref={i === 0 && query ? highlightRef : undefined}
                className="border-b border-[#1F2430]/50 transition-colors hover:bg-[#8B5CF6]/5"
              >
                <td className="py-3 pr-4 font-mono text-xs text-[#F8FAFC]">
                  {u.unit_id.split("-").slice(-2).join("-")}
                </td>
                <td className="py-3 pr-4 text-[#94A3B8]">{u.building_id.split("-").pop()}</td>
                <td className="py-3 pr-4 text-[#F8FAFC]">{u.predicted_issue}</td>
                <td className="py-3 text-right">
                  <span
                    className={`rounded-md border px-2 py-0.5 text-xs font-bold ${riskBgClass(u.risk_score)}`}
                  >
                    {u.risk_score}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {display.length === 0 && (
          <p className="py-8 text-center text-sm text-[#94A3B8]">No units match your search.</p>
        )}
      </div>
    </GlassCard>
  );
}
