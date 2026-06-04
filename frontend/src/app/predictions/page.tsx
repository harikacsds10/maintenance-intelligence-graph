import { AlertTriangle } from "lucide-react";
import { ForecastChart } from "@/components/Charts";
import { FeatureImportanceChart } from "@/components/FeatureImportanceChart";
import { GlassCard } from "@/components/ui/GlassCard";
import { MainContent } from "@/components/MainContent";
import { DemoBadge } from "@/components/DemoBadge";
import { loadInsightsPage } from "@/lib/load-data";
import { getInsights } from "@/lib/insights-server";
import { riskBgClass } from "@/lib/theme";

export default function PredictionsPage() {
  const { data, error } = loadInsightsPage();
  const full = getInsights();
  const featureImportance =
    (full as { feature_importance?: Record<string, number> }).feature_importance ?? {};

  if (error || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8">
        <GlassCard className="text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-[#FACC15]" />
          <p className="mt-2 text-[#94A3B8]">Demo data missing — sync and redeploy.</p>
        </GlassCard>
      </div>
    );
  }

  const { unit_risk_predictions, volume_forecast, recurring_issues } = data;

  return (
    <MainContent>
      <header className="mb-8">
        <DemoBadge />
        <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.25em] text-[#94A3B8]">
          Timeline Forecast
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#F8FAFC]">
          Operational Risk Forecast
        </h1>
        <p className="mt-1 text-sm text-[#94A3B8]">
          XGBoost risk · Prophet forecast · SHAP feature drivers
        </p>
      </header>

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
        <p className="mt-4 text-xs text-[#94A3B8]">
          Seasonal peaks: {volume_forecast.seasonal_peak_months.join(", ")}
        </p>
      </GlassCard>

      {Object.keys(featureImportance).length > 0 && (
        <GlassCard className="mb-8">
          <h2 className="mb-4 text-sm font-semibold tracking-wide text-[#F8FAFC]">
            XGBoost Feature Importance (SHAP-style)
          </h2>
          <FeatureImportanceChart importance={featureImportance} />
        </GlassCard>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard>
          <h2 className="mb-4 text-sm font-semibold tracking-wide text-[#F8FAFC]">
            Unit Failure Risk · 60-day horizon
          </h2>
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
                {unit_risk_predictions.slice(0, 12).map((u) => (
                  <tr key={u.unit_id} className="border-b border-[#1F2430]/50">
                    <td className="py-3 pr-4 font-mono text-xs text-[#F8FAFC]">
                      {u.unit_id.split("-").slice(-2).join("-")}
                    </td>
                    <td className="py-3 pr-4 text-[#94A3B8]">
                      {u.building_id.split("-").pop()}
                    </td>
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
          </div>
        </GlassCard>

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
                <p className="text-lg font-bold text-[#FACC15]">
                  {r.repeat_rate_pct}%
                </p>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </MainContent>
  );
}
