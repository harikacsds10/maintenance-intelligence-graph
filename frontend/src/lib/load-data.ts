import { getDashboard, getGraph, getInsights } from "@/lib/insights-server";
import type { DashboardData, GraphData, Insights } from "@/lib/api";

/** Load demo data directly (works on Vercel without HTTP self-fetch). */
export function loadDashboardPage() {
  try {
    return {
      dashboard: getDashboard() as DashboardData,
      insights: getInsights() as Insights,
      error: null as string | null,
    };
  } catch (e) {
    console.error("Failed to load insights:", e);
    return { dashboard: null, insights: null, error: "missing_data" };
  }
}

export function loadGraphPage() {
  try {
    return { graph: getGraph() as GraphData, error: null as string | null };
  } catch (e) {
    console.error("Failed to load graph:", e);
    return { graph: null, error: "missing_data" };
  }
}

export function loadInsightsPage() {
  try {
    return { data: getInsights() as Insights, error: null as string | null };
  } catch (e) {
    console.error("Failed to load insights:", e);
    return { data: null, error: "missing_data" };
  }
}
