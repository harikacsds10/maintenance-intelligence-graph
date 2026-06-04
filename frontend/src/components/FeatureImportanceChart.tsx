"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface FeatureImportanceChartProps {
  importance: Record<string, number>;
}

const LABELS: Record<string, string> = {
  total_orders: "Prior work orders",
  avg_cost: "Avg repair cost",
  avg_resolution: "Resolution time",
  avg_satisfaction: "Satisfaction",
  hvac_count: "HVAC history",
  plumbing_count: "Plumbing history",
  repeat_issues: "Repeat issues",
  unit_age: "Unit age",
  building_age: "Building age",
  days_since_last: "Days since last WO",
};

export function FeatureImportanceChart({ importance }: FeatureImportanceChartProps) {
  const data = Object.entries(importance)
    .map(([key, value]) => ({
      feature: LABELS[key] ?? key.replace(/_/g, " "),
      score: Number(value.toFixed(4)),
    }))
    .sort((a, b) => b.score - a.score);

  if (data.length === 0) return null;

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} layout="vertical" margin={{ left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1F2430" horizontal={false} />
        <XAxis type="number" tick={{ fill: "#94A3B8", fontSize: 10 }} axisLine={false} tickLine={false} />
        <YAxis
          type="category"
          dataKey="feature"
          width={130}
          tick={{ fill: "#94A3B8", fontSize: 10 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            background: "#111318",
            border: "1px solid #8B5CF6",
            borderRadius: 8,
          }}
        />
        <Bar dataKey="score" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
