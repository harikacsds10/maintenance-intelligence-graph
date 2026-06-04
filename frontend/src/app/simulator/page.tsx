"use client";

import { CostSimulator } from "@/components/CostSimulator";
import { MainContent } from "@/components/MainContent";
import { DemoBadge } from "@/components/DemoBadge";
import { DataSourceBanner } from "@/components/DataSourceBanner";
import { RoleBadge } from "@/components/RoleBadge";
import { useRole } from "@/lib/role-context";
import { filterInsightsByProperty } from "@/lib/filter-by-role";
import { getInsights } from "@/lib/insights-server";

export default function SimulatorPage() {
  const { propertyId } = useRole();
  const insights = filterInsightsByProperty(getInsights(), propertyId);
  const buildings = insights.building_risks ?? [];

  return (
    <MainContent>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <DemoBadge />
          <h1 className="mt-3 text-2xl font-bold text-[#F8FAFC]">Cost Simulator</h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Compare preventative HVAC spend vs do-nothing emergency costs
          </p>
        </div>
        <RoleBadge />
      </header>
      <DataSourceBanner />
      <CostSimulator buildings={buildings} />
    </MainContent>
  );
}
