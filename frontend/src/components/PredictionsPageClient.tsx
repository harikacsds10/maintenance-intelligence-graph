"use client";

import { useMemo } from "react";
import { ForecastChart } from "@/components/Charts";
import { FeatureImportanceChart } from "@/components/FeatureImportanceChart";
import { UnitRiskPanel } from "@/components/UnitRiskPanel";
import { GlassCard } from "@/components/ui/GlassCard";
import { MainContent } from "@/components/MainContent";
import { DemoBadge } from "@/components/DemoBadge";
import { DataSourceBanner } from "@/components/DataSourceBanner";
import { RoleBadge } from "@/components/RoleBadge";
import { useRole } from "@/lib/role-context";
import { filterInsightsByProperty } from "@/lib/filter-by-role";
import type { Insights } from "@/lib/api";
interface PredictionsPageClientProps {
  data: Insights;
  featureImportance: Record<string, number>;
}

export function PredictionsPageClient({ data: raw, featureImportance }: PredictionsPageClientProps) {
  const { propertyId } = useRole();
  const data = useMemo(() => filterInsightsByProperty(raw, propertyId), [raw, propertyId]);
  const { unit_risk_predictions, volume_forecast, recurring_issues } = data;

  return (
    <MainContent>
      <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <DemoBadge />
          <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.25em] text-[#94A3B8]">
            Timeline Forecast
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#F8FAFC]">
            Operational Risk Forecast
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            XGBoost risk · Prophet forecast · SHAP drivers · Unit search & export
          </p>
        </div>
        <RoleBadge />
      </header>

      <DataSourceBanner />

      <GlassCard ai className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-wide text-[#F8FAFC]">
            Maintenance Volume Forecast
          </h2>
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              volume_forecast.trend_pct > 0
                ? "bg-[#EF4444]/15 text-[#EF4444]"
                : "bg-[#22C55E]/15 text-[#22C55E]"
            }`}
          >
            {volume_forecast.trend_pct > 0 ? "↑" : "↓"}{" "}
            {Math.abs(volume_forecast.trend_pct)}% projected
          </span>
        </div>
        <ForecastChart
          history={volume_forecast.history}
          forecast={volume_forecast.forecast}
        />
      </GlassCard>

      <div className="mb-8">
        <UnitRiskPanel units={unit_risk_predictions} />
      </div>

      {Object.keys(featureImportance).length > 0 && (
        <GlassCard className="mb-8">
          <h2 className="mb-4 text-sm font-semibold tracking-wide text-[#F8FAFC]">
            XGBoost Feature Importance
          </h2>
          <FeatureImportanceChart importance={featureImportance} />
        </GlassCard>
      )}

      <GlassCard>
        <h2 className="mb-4 text-sm font-semibold tracking-wide text-[#F8FAFC]">
          Recurring Patterns (HDBSCAN)
        </h2>
        <div className="space-y-2">
          {recurring_issues.slice(0, 8).map((r) => (
            <div
              key={r.issue_type}
              className="flex items-center justify-between rounded-lg border border-[#1F2430] bg-[#08090D]/50 px-4 py-3"
            >
              <div>
                <p className="text-sm font-medium text-[#F8FAFC]">{r.issue_type}</p>
                <p className="text-xs text-[#94A3B8]">{r.affected_units} units</p>
              </div>
              <p className="text-lg font-bold text-[#FACC15]">{r.repeat_rate_pct}%</p>
            </div>
          ))}
        </div>
      </GlassCard>
    </MainContent>
  );
}
