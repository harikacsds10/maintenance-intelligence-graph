"use client";

import { useState } from "react";
import { PortfolioMap } from "@/components/PortfolioMap";
import { BuildingDrillDown } from "@/components/BuildingDrillDown";
import { MainContent } from "@/components/MainContent";
import { DemoBadge } from "@/components/DemoBadge";
import { DataSourceBanner } from "@/components/DataSourceBanner";
import { RoleBadge } from "@/components/RoleBadge";
import { GlassCard } from "@/components/ui/GlassCard";
import { useRole } from "@/lib/role-context";
import { filterInsightsByProperty } from "@/lib/filter-by-role";
import { getInsights } from "@/lib/insights-server";
import type { BuildingRisk } from "@/lib/api";

export default function MapPage() {
  const { propertyId } = useRole();
  const insights = filterInsightsByProperty(getInsights(), propertyId);
  const buildings = insights.building_risks ?? [];
  const [selected, setSelected] = useState<BuildingRisk | null>(null);

  return (
    <MainContent>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <DemoBadge />
          <h1 className="mt-3 text-2xl font-bold text-[#F8FAFC]">Portfolio Map</h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Buildings colored by operational risk — click for unit drill-down
          </p>
        </div>
        <RoleBadge />
      </header>
      <DataSourceBanner />
      <GlassCard hover={false} className="!p-3">
        <PortfolioMap buildings={buildings} onSelect={setSelected} />
      </GlassCard>
      <BuildingDrillDown
        building={selected}
        units={insights.unit_risk_predictions}
        onClose={() => setSelected(null)}
      />
    </MainContent>
  );
}
