import { Suspense } from "react";
import { AlertTriangle } from "lucide-react";
import { DashboardClient } from "@/components/DashboardClient";
import { LoadingNetwork } from "@/components/LoadingNetwork";
import { GlassCard } from "@/components/ui/GlassCard";
import { fetchAPI, type DashboardData, type Insights } from "@/lib/api";

async function getData() {
  try {
    const [dashboard, insights] = await Promise.all([
      fetchAPI<DashboardData>("/api/dashboard"),
      fetchAPI<Insights>("/api/insights"),
    ]);
    return { dashboard, insights, error: null };
  } catch {
    return { dashboard: null, insights: null, error: "Backend unavailable" };
  }
}

export default async function DashboardPage() {
  const { dashboard, insights, error } = await getData();

  if (error || !dashboard || !insights) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8 pr-[396px]">
        <GlassCard className="max-w-md text-center">
          <AlertTriangle className="mx-auto h-10 w-10 text-[#FACC15]" />
          <h1 className="mt-4 text-xl font-semibold text-[#F8FAFC]">Start the backend</h1>
          <p className="mt-2 text-sm text-[#94A3B8]">
            Run <code className="text-[#8B5CF6]">./start.sh</code> from the project root.
          </p>
        </GlassCard>
      </div>
    );
  }

  return (
    <Suspense fallback={<LoadingNetwork />}>
      <DashboardClient dashboard={dashboard} insights={insights} />
    </Suspense>
  );
}
