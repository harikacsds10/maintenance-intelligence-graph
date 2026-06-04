"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { IssueBarChart, VolumeChart } from "@/components/Charts";
import { HeroHealthScore } from "@/components/HeroHealthScore";
import { AIInsights } from "@/components/AIInsights";
import { RiskHeatMap } from "@/components/RiskHeatMap";
import { RecommendationFeed } from "@/components/RecommendationFeed";
import { GlassCard } from "@/components/ui/GlassCard";
import { DemoBadge } from "@/components/DemoBadge";
import { AlertBanner } from "@/components/AlertBanner";
import { BuildingDrillDown } from "@/components/BuildingDrillDown";
import { MainContent } from "@/components/MainContent";
import { DataSourceBanner } from "@/components/DataSourceBanner";
import { RoleBadge } from "@/components/RoleBadge";
import { useRole } from "@/lib/role-context";
import { filterInsightsByProperty } from "@/lib/filter-by-role";
import type { BuildingRisk, DashboardData, Insights } from "@/lib/api";
import { formatCurrency, formatNumber } from "@/lib/utils";

interface DashboardClientProps {
  dashboard: DashboardData;
  insights: Insights;
}

export function DashboardClient({ dashboard: rawDashboard, insights: rawInsights }: DashboardClientProps) {
  const { propertyId } = useRole();
  const [selectedBuilding, setSelectedBuilding] = useState<BuildingRisk | null>(null);

  const insights = useMemo(
    () => filterInsightsByProperty(rawInsights, propertyId),
    [rawInsights, propertyId]
  );

  const dashboard = useMemo(() => {
    if (!propertyId) return rawDashboard;
    return {
      ...rawDashboard,
      kpis: insights.kpis,
      building_risks: insights.building_risks ?? rawDashboard.building_risks,
      high_risk_summary:
        insights.high_risk_summary ?? rawDashboard.high_risk_summary,
    };
  }, [rawDashboard, insights, propertyId]);

  const { kpis, monthly_trend, issue_breakdown, building_risks, high_risk_summary } =
    dashboard;
  const recommendations = insights.recommendations ?? [];
  const totalSavings = recommendations.reduce((s, r) => s + r.estimated_savings, 0);
  const topBuilding = building_risks[0];

  return (
    <MainContent>
      <motion.header
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mb-4 flex flex-wrap items-start justify-between gap-3"
      >
        <div className="text-center md:text-left">
          <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#94A3B8]">
            Mission Control · Property Operations
          </p>
          <div className="mt-2 flex justify-center md:justify-start">
            <DemoBadge />
          </div>
        </div>
        <RoleBadge />
      </motion.header>

      <DataSourceBanner />

      <HeroHealthScore score={kpis.portfolio_health_score} delta={3} />

      <AlertBanner
        hvacChange={kpis.hvac_failure_change_pct}
        unitsAtRisk={high_risk_summary.units_at_risk}
        buildingLabel={topBuilding ? `${topBuilding.property_id} ${topBuilding.label}` : "Building B"}
      />

      <AIInsights
        hvacChange={kpis.hvac_failure_change_pct}
        unitsAtRisk={high_risk_summary.units_at_risk}
        potentialSavings={totalSavings || 38000}
        buildingLabel={topBuilding ? `${topBuilding.label}` : "Building B"}
      />

      <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-5">
        {[
          { label: "Repeat Rate", value: `${kpis.repeat_maintenance_rate_pct}%` },
          { label: "Avg Resolution", value: `${kpis.avg_resolution_hours}h` },
          { label: "Units at Risk", value: high_risk_summary.units_at_risk },
          { label: "Backlog", value: kpis.work_order_backlog },
          { label: "Cost / Unit", value: formatCurrency(kpis.cost_per_unit) },
        ].map((kpi, i) => (
          <GlassCard key={kpi.label} className="!p-4">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + i * 0.05 }}
            >
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#94A3B8]">
                {kpi.label}
              </p>
              <p className="mt-1 text-xl font-bold text-[#F8FAFC]">{kpi.value}</p>
            </motion.div>
          </GlassCard>
        ))}
      </div>

      <div className="mt-8">
        <h2 className="mb-4 text-sm font-semibold tracking-wide text-[#F8FAFC]">
          Portfolio Risk Heat Map
        </h2>
        <RiskHeatMap buildings={building_risks} onSelectBuilding={setSelectedBuilding} />
      </div>

      <BuildingDrillDown
        building={selectedBuilding}
        units={insights.unit_risk_predictions}
        onClose={() => setSelectedBuilding(null)}
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <GlassCard>
          <h2 className="mb-4 text-sm font-semibold tracking-wide text-[#F8FAFC]">
            Maintenance Volume
          </h2>
          <VolumeChart data={monthly_trend} />
        </GlassCard>
        <GlassCard>
          <h2 className="mb-4 text-sm font-semibold tracking-wide text-[#F8FAFC]">
            Issue Distribution
          </h2>
          <IssueBarChart data={issue_breakdown} />
        </GlassCard>
      </div>

      <div className="mt-8">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-semibold tracking-wide text-[#F8FAFC]">
            AI Recommendations
          </h2>
          <span className="rounded-full bg-[#8B5CF6]/20 px-2 py-0.5 text-[10px] font-medium text-[#8B5CF6]">
            Generated automatically
          </span>
        </div>
        <RecommendationFeed recommendations={recommendations} />
      </div>

      <p className="mt-8 text-center text-[10px] tracking-wide text-[#94A3B8]">
        {formatNumber(kpis.total_work_orders)} work orders · {kpis.total_units} units ·{" "}
        {kpis.total_properties} properties
      </p>
    </MainContent>
  );
}
