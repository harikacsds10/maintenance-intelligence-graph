"use client";

import { useMemo, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { formatCurrency } from "@/lib/utils";
import type { BuildingRisk } from "@/lib/api";

interface CostSimulatorProps {
  buildings: BuildingRisk[];
}

export function CostSimulator({ buildings }: CostSimulatorProps) {
  const hvacBuildings = buildings.filter((b) => b.hvac_pct >= 15);
  const defaultBld =
    hvacBuildings.find((b) => b.label.includes("B")) ?? hvacBuildings[0] ?? buildings[0];

  const [buildingId, setBuildingId] = useState(defaultBld?.building_id ?? "");
  const [investment, setInvestment] = useState(8500);
  const [timing, setTiming] = useState<"now" | "later">("now");

  const building = buildings.find((b) => b.building_id === buildingId) ?? defaultBld;

  const result = useMemo(() => {
    if (!building) return null;
    const doNothingCost = building.avg_cost * building.total_orders * 0.35;
    const emergencyMultiplier = timing === "later" ? 1.45 : 1;
    const doNothing = doNothingCost * emergencyMultiplier;
    const proactiveSaves = doNothing * (0.35 + building.hvac_pct / 200);
    const netSavings = Math.max(0, proactiveSaves - investment);
    const riskReduction = Math.min(40, 12 + building.hvac_pct * 0.35 + investment / 2000);

    return {
      doNothing: Math.round(doNothing),
      proactive: Math.round(doNothing - netSavings),
      netSavings: Math.round(netSavings),
      riskReduction: Math.round(riskReduction),
      roi: investment > 0 ? Math.round((netSavings / investment) * 100) : 0,
    };
  }, [building, investment, timing]);

  if (!building || !result) return null;

  return (
    <GlassCard ai>
      <h2 className="mb-1 text-sm font-semibold tracking-wide text-[#F8FAFC]">
        Cost Simulator
      </h2>
      <p className="mb-6 text-xs text-[#94A3B8]">
        Model HVAC preventative spend vs waiting for emergency work orders
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-[10px] uppercase tracking-wider text-[#94A3B8]">
            Building
          </label>
          <select
            value={buildingId}
            onChange={(e) => setBuildingId(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#1F2430] bg-[#08090D] px-3 py-2 text-sm text-[#F8FAFC]"
          >
            {buildings.map((b) => (
              <option key={b.building_id} value={b.building_id}>
                {b.property_id} · {b.label} (risk {b.risk_score})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[10px] uppercase tracking-wider text-[#94A3B8]">
            Timing
          </label>
          <select
            value={timing}
            onChange={(e) => setTiming(e.target.value as "now" | "later")}
            className="mt-1 w-full rounded-lg border border-[#1F2430] bg-[#08090D] px-3 py-2 text-sm text-[#F8FAFC]"
          >
            <option value="now">Fix HVAC this month</option>
            <option value="later">Delay 90 days (do-nothing)</option>
          </select>
        </div>
      </div>

      <div className="mt-6">
        <label className="flex justify-between text-[10px] uppercase tracking-wider text-[#94A3B8]">
          <span>Preventative investment</span>
          <span className="text-[#F8FAFC]">{formatCurrency(investment)}</span>
        </label>
        <input
          type="range"
          min={2000}
          max={25000}
          step={500}
          value={investment}
          onChange={(e) => setInvestment(Number(e.target.value))}
          className="mt-2 w-full accent-[#8B5CF6]"
        />
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/5 p-4">
          <p className="text-[10px] uppercase text-[#94A3B8]">Do nothing (90d)</p>
          <p className="mt-1 text-xl font-bold text-[#EF4444]">
            {formatCurrency(result.doNothing)}
          </p>
        </div>
        <div className="rounded-lg border border-[#8B5CF6]/30 bg-[#8B5CF6]/5 p-4">
          <p className="text-[10px] uppercase text-[#94A3B8]">Proactive path</p>
          <p className="mt-1 text-xl font-bold text-[#8B5CF6]">
            {formatCurrency(result.proactive)}
          </p>
        </div>
        <div className="rounded-lg border border-[#22C55E]/30 bg-[#22C55E]/5 p-4">
          <p className="text-[10px] uppercase text-[#94A3B8]">Net savings</p>
          <p className="mt-1 text-xl font-bold text-[#22C55E]">
            {formatCurrency(result.netSavings)}
          </p>
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-[#94A3B8]">
        Est. risk reduction {result.riskReduction}% · ROI {result.roi}% · Based on{" "}
        {building.label} HVAC exposure ({building.hvac_pct}%)
      </p>
    </GlassCard>
  );
}
