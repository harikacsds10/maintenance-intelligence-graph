"use client";

import { useState } from "react";
import { RiskHeatMap } from "@/components/RiskHeatMap";
import { BuildingDrillDown } from "@/components/BuildingDrillDown";
import { GlassCard } from "@/components/ui/GlassCard";
import { MainContent } from "@/components/MainContent";
import { DemoBadge } from "@/components/DemoBadge";
import type { BuildingRisk, DashboardData, Insights } from "@/lib/api";

interface HeatmapPageClientProps {
  dashboard: DashboardData;
  units: Insights["unit_risk_predictions"];
}

export function HeatmapPageClient({ dashboard, units }: HeatmapPageClientProps) {
  const [selected, setSelected] = useState<BuildingRisk | null>(null);

  return (
    <MainContent>
      <header className="mb-8">
        <DemoBadge />
        <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.25em] text-[#94A3B8]">
          Weather Radar View
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#F8FAFC]">Portfolio Risk Heat Map</h1>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Click a building for unit-level drill-down
        </p>
      </header>

      <GlassCard hover={false}>
        <RiskHeatMap
          buildings={dashboard.building_risks}
          onSelectBuilding={setSelected}
        />
      </GlassCard>

      <BuildingDrillDown
        building={selected}
        units={units}
        onClose={() => setSelected(null)}
      />

      <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-[#94A3B8]">
        {[
          ["Low", "#22C55E"],
          ["Medium", "#FACC15"],
          ["High", "#F97316"],
          ["Critical", "#EF4444"],
        ].map(([label, color]) => (
          <span key={label} className="flex items-center gap-2">
            <span
              className="h-3 w-8 rounded"
              style={{ background: `linear-gradient(90deg, ${color}, transparent)` }}
            />
            {label}
          </span>
        ))}
      </div>
    </MainContent>
  );
}
