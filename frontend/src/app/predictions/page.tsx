import { AlertTriangle } from "lucide-react";
import { PredictionsPageClient } from "@/components/PredictionsPageClient";
import { GlassCard } from "@/components/ui/GlassCard";
import { loadInsightsPage } from "@/lib/load-data";
import { getInsights } from "@/lib/insights-server";

export default function PredictionsPage() {
  const { data, error } = loadInsightsPage();
  const full = getInsights();
  const featureImportance =
    (full as { feature_importance?: Record<string, number> }).feature_importance ?? {};

  if (error || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8">
        <GlassCard className="text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-[#FACC15]" />
          <p className="mt-2 text-[#94A3B8]">Demo data missing — sync and redeploy.</p>
        </GlassCard>
      </div>
    );
  }

  return <PredictionsPageClient data={data} featureImportance={featureImportance} />;
}
