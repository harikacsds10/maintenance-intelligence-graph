import insightsJson from "@/data/insights.json";
import type { DashboardData, GraphData, Insights } from "@/lib/api";

export const insights = insightsJson as Insights & {
  monthly_trend: DashboardData["monthly_trend"];
  issue_breakdown: DashboardData["issue_breakdown"];
  building_risks: DashboardData["building_risks"];
  high_risk_summary: DashboardData["high_risk_summary"];
  technician_metrics: DashboardData["technician_metrics"];
  issue_clusters: unknown[];
  recurring_issues: Insights["recurring_issues"];
  recommendations: Insights["recommendations"];
  generated_at: string;
};

export function getInsights(): typeof insights {
  return insights;
}

export function getDashboard(): DashboardData {
  const data = getInsights();
  return {
    kpis: data.kpis,
    monthly_trend: data.monthly_trend,
    issue_breakdown: data.issue_breakdown,
    building_risks: data.building_risks,
    high_risk_summary: data.high_risk_summary,
    technician_metrics: data.technician_metrics,
    generated_at: data.generated_at,
  };
}

export function getGraph(): GraphData {
  return getInsights().graph;
}
