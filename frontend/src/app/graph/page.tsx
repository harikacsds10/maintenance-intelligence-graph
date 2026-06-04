import { AlertTriangle } from "lucide-react";
import { GraphPageClient } from "@/components/GraphPageClient";
import { GlassCard } from "@/components/ui/GlassCard";
import { loadGraphPage } from "@/lib/load-data";

export default function GraphPage() {
  const { graph, error } = loadGraphPage();

  if (error || !graph) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8">
        <GlassCard className="text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-[#FACC15]" />
          <p className="mt-2 text-[#94A3B8]">Demo data missing — sync and redeploy.</p>
        </GlassCard>
      </div>
    );
  }

  return <GraphPageClient graph={graph} />;
}
