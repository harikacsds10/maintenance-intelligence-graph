import type { BuildingRisk, Insights, UnitRisk } from "@/lib/api";

export function filterInsightsByProperty(
  insights: Insights & {
    building_risks?: BuildingRisk[];
    monthly_trend?: unknown[];
    issue_breakdown?: { issue: string; count: number }[];
  },
  propertyId: string | null
) {
  if (!propertyId) return insights;

  const unit_risk_predictions = insights.unit_risk_predictions.filter(
    (u) => u.property_id === propertyId
  );
  const building_risks = (insights.building_risks ?? []).filter(
    (b) => b.property_id === propertyId
  );

  const scale = building_risks.length / Math.max(insights.building_risks?.length ?? 1, 1);

  return {
    ...insights,
    unit_risk_predictions,
    building_risks,
    kpis: {
      ...insights.kpis,
      total_properties: 1,
      total_units: Math.round(insights.kpis.total_units * scale * 3) || unit_risk_predictions.length,
      portfolio_health_score: Math.min(
        100,
        Math.round(insights.kpis.portfolio_health_score * (0.85 + scale * 0.1))
      ),
    },
    high_risk_summary: {
      units_at_risk: unit_risk_predictions.filter((u) => u.risk_score >= 60).length,
      elevated_buildings: building_risks.filter((b) => b.risk_score >= 55).slice(0, 5),
      top_predicted_issue: unit_risk_predictions[0]?.predicted_issue ?? null,
    },
    recommendations: insights.recommendations.filter((r) =>
      r.action.includes(propertyId) || r.rationale.includes(propertyId)
    ),
  };
}

export function filterUnits(
  units: UnitRisk[],
  query: string,
  propertyId: string | null
): UnitRisk[] {
  let list = propertyId ? units.filter((u) => u.property_id === propertyId) : units;
  const q = query.trim().toLowerCase();
  if (!q) return list;

  return list.filter((u) => {
    const shortId = u.unit_id.split("-").slice(-2).join("-").toLowerCase();
    const bld = u.building_id.toLowerCase();
    const prop = u.property_id.toLowerCase();
    return (
      u.unit_id.toLowerCase().includes(q) ||
      shortId.includes(q) ||
      bld.includes(q) ||
      prop.includes(q) ||
      u.predicted_issue.toLowerCase().includes(q) ||
      (q.startsWith("u") && shortId.includes(q.replace(/^u-?/, "u")))
    );
  });
}
