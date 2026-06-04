"use client";

import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface VolumeChartProps {
  data: { month: string; volume: number; cost: number }[];
}

export function VolumeChart({ data }: VolumeChartProps) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart data={data}>
        <defs>
          <linearGradient id="volumeGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#1F2430" vertical={false} />
        <XAxis dataKey="month" tick={{ fill: "#94A3B8", fontSize: 10 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: "#94A3B8", fontSize: 10 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{
            background: "#111318",
            border: "1px solid #1F2430",
            borderRadius: 8,
            color: "#F8FAFC",
          }}
        />
        <Area type="monotone" dataKey="volume" stroke="none" fill="url(#volumeGlow)" />
        <Line
          type="monotone"
          dataKey="volume"
          stroke="#8B5CF6"
          strokeWidth={2}
          dot={false}
          animationDuration={1200}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

interface IssueBarChartProps {
  data: { issue: string; count: number }[];
}

export function IssueBarChart({ data }: IssueBarChartProps) {
  const trimmed = data.map((d) => ({
    ...d,
    issue: d.issue.length > 16 ? d.issue.slice(0, 14) + "…" : d.issue,
  }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={trimmed} layout="vertical" margin={{ left: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1F2430" horizontal={false} />
        <XAxis type="number" tick={{ fill: "#94A3B8", fontSize: 10 }} axisLine={false} tickLine={false} />
        <YAxis
          type="category"
          dataKey="issue"
          width={110}
          tick={{ fill: "#94A3B8", fontSize: 10 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            background: "#111318",
            border: "1px solid #1F2430",
            borderRadius: 8,
          }}
        />
        <Bar dataKey="count" fill="#F97316" radius={[0, 4, 4, 0]} animationDuration={1000} />
      </BarChart>
    </ResponsiveContainer>
  );
}

interface ForecastChartProps {
  history: { date: string; volume: number }[];
  forecast: { date: string; volume: number; lower: number; upper: number }[];
}

export function ForecastChart({ history, forecast }: ForecastChartProps) {
  const combined = [
    ...history.map((h) => ({
      date: h.date,
      actual: h.volume,
      forecast: null as number | null,
      lower: null as number | null,
      upper: null as number | null,
    })),
    ...forecast.map((f) => ({
      date: f.date,
      actual: null as number | null,
      forecast: f.volume,
      lower: f.lower,
      upper: f.upper,
    })),
  ];

  // bridge last actual to first forecast
  if (history.length > 0 && forecast.length > 0) {
    const last = combined[history.length - 1];
    if (last) last.forecast = last.actual;
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <ComposedChart data={combined}>
        <defs>
          <linearGradient id="bandGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.2} />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#1F2430" vertical={false} />
        <XAxis dataKey="date" tick={{ fill: "#94A3B8", fontSize: 10 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: "#94A3B8", fontSize: 10 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{
            background: "#111318",
            border: "1px solid #8B5CF6",
            borderRadius: 8,
            boxShadow: "0 0 20px rgba(139,92,246,0.2)",
          }}
        />
        <Area
          type="monotone"
          dataKey="upper"
          stroke="none"
          fill="url(#bandGlow)"
          connectNulls
        />
        <Area type="monotone" dataKey="lower" stroke="none" fill="#08090D" connectNulls />
        <Line
          type="monotone"
          dataKey="actual"
          stroke="#F8FAFC"
          strokeWidth={2}
          dot={false}
          connectNulls
          animationDuration={1500}
        />
        <Line
          type="monotone"
          dataKey="forecast"
          stroke="#8B5CF6"
          strokeWidth={2}
          strokeDasharray="6 4"
          dot={false}
          connectNulls
          animationDuration={1500}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
