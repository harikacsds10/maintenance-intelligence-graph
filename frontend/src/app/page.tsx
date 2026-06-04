import { AlertTriangle } from "lucide-react";
import { DashboardClient } from "@/components/DashboardClient";
import { GlassCard } from "@/components/ui/GlassCard";
import { loadDashboardPage } from "@/lib/load-data";

export default function DashboardPage() {
  const { dashboard, insights, error } = loadDashboardPage();

  if (error || !dashboard || !insights) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8 pr-[396px]">
        <GlassCard className="max-w-md text-center">
          <AlertTriangle className="mx-auto h-10 w-10 text-[#FACC15]" />
          <h1 className="mt-4 text-xl font-semibold text-[#F8FAFC]">Demo data missing</h1>
          <p className="mt-2 text-sm text-[#94A3B8]">
            The bundled insights file was not included in this deploy. Re-deploy after running{" "}
            <code className="text-[#8B5CF6]">./scripts/sync-vercel-data.sh</code> and pushing to
            GitHub.
          </p>
        </GlassCard>
      </div>
    );
  }

  return <DashboardClient dashboard={dashboard} insights={insights} />;
}
