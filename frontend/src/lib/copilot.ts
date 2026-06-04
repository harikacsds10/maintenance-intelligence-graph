import type { Insights } from "@/lib/api";

type InsightsData = Insights & {
  building_risks?: {
    label: string;
    property_id: string;
    risk_score: number;
    total_orders: number;
    hvac_pct: number;
  }[];
  graph?: Insights["graph"];
};

export function answerQuery(query: string, insights: InsightsData): { answer: string; source: string; query: string } {
  const q = query.toLowerCase();
  const kpis = insights.kpis ?? {};
  const parts: string[] = [];

  if (["risk", "highest", "properties", "portfolio"].some((w) => q.includes(w))) {
    parts.push(`Portfolio Health Score: **${kpis.portfolio_health_score ?? 0}/100**.`);
    for (const b of insights.building_risks?.slice(0, 3) ?? []) {
      parts.push(
        `- ${b.property_id} ${b.label}: risk score ${b.risk_score}, ${b.total_orders} work orders, ${b.hvac_pct}% HVAC-related.`
      );
    }
    const unitsAtRisk = insights.unit_risk_predictions?.filter((u) => u.risk_score >= 60).length ?? 0;
    parts.push(`${unitsAtRisk} units flagged with elevated 60-day failure risk.`);
  } else if (q.includes("building c") || q.includes("hvac")) {
    const bld = insights.building_risks?.find((b) => b.label === "BLD-C") ?? insights.building_risks?.[0];
    const hvacPct = kpis.hvac_failure_change_pct ?? 0;
    parts.push(
      `HVAC failures are ${hvacPct > 0 ? "up" : "down"} ${Math.abs(hvacPct).toFixed(0)}% vs prior quarter.`
    );
    if (bld) {
      parts.push(
        `${bld.label} (${bld.property_id}) shows risk score ${bld.risk_score} with ${bld.hvac_pct}% HVAC ticket share.`
      );
    }
    const chains = insights.graph?.root_causes ?? [];
    if (chains[0]?.chain_example) {
      parts.push(`Root cause pattern: ${chains[0].chain_example.join(" → ")}`);
    }
  } else if (["prevent", "next month", "proactive", "recommend", "plan"].some((w) => q.includes(w))) {
    for (const r of insights.recommendations?.slice(0, 4) ?? []) {
      parts.push(`- **[${r.priority.toUpperCase()}]** ${r.action} — ${r.rationale}`);
    }
  } else if (["recurring", "repeat", "pattern"].some((w) => q.includes(w))) {
    for (const ri of insights.recurring_issues?.slice(0, 5) ?? []) {
      parts.push(
        `- ${ri.issue_type}: ${ri.repeat_rate_pct}% repeat rate, ${ri.affected_units} units affected.`
      );
    }
  } else if (q.includes("why") || q.includes("explain")) {
    const unitsAtRisk = insights.unit_risk_predictions?.filter((u) => u.risk_score >= 60).length ?? 0;
    parts.push(
      `Portfolio health is ${kpis.portfolio_health_score}. HVAC failures changed ${(kpis.hvac_failure_change_pct ?? 0) >= 0 ? "+" : ""}${kpis.hvac_failure_change_pct?.toFixed(0)}%. ${unitsAtRisk} units likely need maintenance next month.`
    );
    const rc = insights.graph?.root_causes?.[0];
    if (rc?.chain_example) {
      parts.push(`Key chain: ${rc.chain_example.join(" → ")}`);
    }
  } else {
    parts.push(
      `Portfolio has ${(kpis.total_work_orders ?? 0).toLocaleString()} work orders across ${kpis.total_units ?? 0} units. Health score: ${kpis.portfolio_health_score}.`
    );
    parts.push("Ask about risk, HVAC trends, preventative maintenance, or recurring issues.");
  }

  return { answer: parts.join("\n\n"), source: "rules", query };
}
