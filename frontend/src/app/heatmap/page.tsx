import { AlertTriangle } from "lucide-react";
import { RiskHeatMap } from "@/components/RiskHeatMap";
import { GlassCard } from "@/components/ui/GlassCard";
import { fetchAPI, type DashboardData } from "@/lib/api";

async function getData() {
  try {
    return { dashboard: await fetchAPI<DashboardData>("/api/dashboard"), error: null };
  } catch {
    return { dashboard: null, error: "Backend unavailable" };
  }
}

export default async function HeatMapPage() {
  const { dashboard, error } = await getData();

  if (error || !dashboard) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8 pr-[396px]">
        <GlassCard className="text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-[#FACC15]" />
          <p className="mt-2 text-[#94A3B8]">Start the backend with ./start.sh</p>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="p-8 pr-[396px]">
      <header className="mb-8">
        <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#94A3B8]">
          Weather Radar View
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#F8FAFC]">Portfolio Risk Heat Map</h1>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Hover buildings for risk score, work orders, and cost impact
        </p>
      </header>

      <GlassCard hover={false}>
        <RiskHeatMap buildings={dashboard.building_risks} />
      </GlassCard>

      <div className="mt-6 flex items-center justify-center gap-6 text-xs text-[#94A3B8]">
        <span className="flex items-center gap-2">
          <span className="h-3 w-8 rounded bg-gradient-to-r from-[#22C55E] to-[#22C55E]/30" />
          Low
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-8 rounded bg-gradient-to-r from-[#FACC15] to-[#FACC15]/30" />
          Medium
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-8 rounded bg-gradient-to-r from-[#F97316] to-[#F97316]/30" />
          High
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-8 rounded bg-gradient-to-r from-[#EF4444] to-[#EF4444]/30" />
          Critical
        </span>
      </div>
    </div>
  );
}
