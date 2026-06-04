export const theme = {
  bg: "#08090D",
  card: "#111318",
  border: "#1F2430",
  text: "#F8FAFC",
  textSecondary: "#94A3B8",
  risk: {
    low: "#22C55E",
    medium: "#FACC15",
    high: "#F97316",
    critical: "#EF4444",
  },
  ai: "#8B5CF6",
  nodes: {
    Property: "#3B82F6",
    Building: "#A855F7",
    Unit: "#F8FAFC",
    IssueType: "#F97316",
    Critical: "#EF4444",
    Technician: "#22C55E",
    Equipment: "#64748B",
  },
} as const;

export function riskColor(score: number): string {
  if (score >= 75) return theme.risk.critical;
  if (score >= 55) return theme.risk.high;
  if (score >= 35) return theme.risk.medium;
  return theme.risk.low;
}

export function riskLabel(score: number): string {
  if (score >= 75) return "Critical";
  if (score >= 55) return "High";
  if (score >= 35) return "Medium";
  return "Low";
}

export function riskBgClass(score: number): string {
  if (score >= 75) return "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30";
  if (score >= 55) return "bg-[#F97316]/15 text-[#F97316] border-[#F97316]/30";
  if (score >= 35) return "bg-[#FACC15]/15 text-[#FACC15] border-[#FACC15]/30";
  return "bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30";
}
