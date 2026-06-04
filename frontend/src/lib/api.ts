/** Resolve API base URL for server/client fetches. */
export function getApiBase(): string {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  const port = process.env.PORT ?? "3000";
  return `http://127.0.0.1:${port}`;
}

export const API_BASE = getApiBase();

export async function fetchAPI<T>(path: string): Promise<T> {
  const base = getApiBase();
  const res = await fetch(`${base}${path}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export async function postAPI<T>(path: string, body: unknown): Promise<T> {
  const base = typeof window !== "undefined" ? "" : getApiBase();
  const url = base ? `${base}${path}` : path;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export interface KPIs {
  portfolio_health_score: number;
  total_work_orders: number;
  total_units: number;
  total_properties: number;
  repeat_maintenance_rate_pct: number;
  avg_resolution_hours: number;
  cost_per_unit: number;
  work_order_backlog: number;
  volume_change_pct: number;
  hvac_failure_change_pct: number;
  total_maintenance_cost: number;
}

export interface DashboardData {
  kpis: KPIs;
  monthly_trend: { month: string; volume: number; cost: number }[];
  issue_breakdown: { issue: string; count: number }[];
  building_risks: BuildingRisk[];
  high_risk_summary: {
    units_at_risk: number;
    elevated_buildings: BuildingRisk[];
    top_predicted_issue: string | null;
  };
  technician_metrics: TechnicianMetric[];
  generated_at: string;
}

export interface BuildingRisk {
  building_id: string;
  property_id: string;
  label: string;
  risk_score: number;
  total_orders: number;
  hvac_pct: number;
  avg_cost: number;
}

export interface TechnicianMetric {
  technician: string;
  jobs_completed: number;
  avg_resolution_hours: number;
  avg_satisfaction: number;
  avg_cost: number;
}

export interface UnitRisk {
  unit_id: string;
  building_id: string;
  property_id: string;
  risk_score: number;
  predicted_issue: string;
  horizon_days: number;
  probability_pct: number;
  total_prior_orders: number;
}

export interface Recommendation {
  id: string;
  priority: "high" | "medium" | "low";
  action: string;
  rationale: string;
  risk_reduction: number;
  estimated_savings: number;
  category: string;
}

export interface GraphData {
  node_count: number;
  edge_count: number;
  top_central_issues: { issue: string; score: number }[];
  root_causes: {
    root_cause: string;
    downstream_issues: string[];
    impact_score: number;
    chain_example: string[];
  }[];
  visualization: {
    nodes: { id: string; label: string; type: string; size: number }[];
    links: { source: string; target: string; relation: string; weight: number }[];
  };
}

export interface Insights {
  kpis: KPIs;
  unit_risk_predictions: UnitRisk[];
  building_risks?: BuildingRisk[];
  monthly_trend?: DashboardData["monthly_trend"];
  issue_breakdown?: DashboardData["issue_breakdown"];
  high_risk_summary?: DashboardData["high_risk_summary"];
  recurring_issues: { issue_type: string; repeat_rate_pct: number; affected_units: number }[];
  recommendations: Recommendation[];
  graph: GraphData;
  volume_forecast: {
    history: { date: string; volume: number }[];
    forecast: { date: string; volume: number; lower: number; upper: number }[];
    trend_pct: number;
    seasonal_peak_months: string[];
  };
}
