import { AlertTriangle } from "lucide-react";
import { HeatmapPageClient } from "@/components/HeatmapPageClient";
import { GlassCard } from "@/components/ui/GlassCard";
import { loadDashboardPage } from "@/lib/load-data";

export default function HeatMapPage() {
  const { dashboard, insights, error } = loadDashboardPage();

  if (error || !dashboard || !insights) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8">
        <GlassCard className="text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-[#FACC15]" />
          <p className="mt-2 text-[#94A3B8]">Demo data missing — sync and redeploy.</p>
        </GlassCard>
      </div>
    );
  }

  return (
    <HeatmapPageClient
      dashboard={dashboard}
      units={insights.unit_risk_predictions}
    />
  );
}
