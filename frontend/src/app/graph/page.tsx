import { AlertTriangle } from "lucide-react";
import { GraphViz } from "@/components/GraphViz";
import { GlassCard } from "@/components/ui/GlassCard";
import { fetchAPI, type GraphData } from "@/lib/api";
import { theme } from "@/lib/theme";

async function getGraph() {
  try {
    return { graph: await fetchAPI<GraphData>("/api/graph"), error: null };
  } catch {
    return { graph: null, error: "Backend unavailable" };
  }
}

const LEGEND = [
  { label: "Property", color: theme.nodes.Property },
  { label: "Building", color: theme.nodes.Building },
  { label: "Unit", color: theme.nodes.Unit },
  { label: "Issue", color: theme.nodes.IssueType },
  { label: "Critical", color: theme.nodes.Critical },
  { label: "Technician", color: theme.nodes.Technician },
];

export default async function GraphPage() {
  const { graph, error } = await getGraph();

  if (error || !graph) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8 pr-[396px]">
        <GlassCard className="text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-[#FACC15]" />
          <p className="mt-2 text-[#94A3B8]">Start the backend with ./start.sh</p>
        </GlassCard>
      </div>
    );
  }

  const { visualization, root_causes, top_central_issues, node_count, edge_count } =
    graph;

  return (
    <div className="p-8 pr-[396px]">
      <header className="mb-6">
        <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#94A3B8]">
          Neural Network View
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#F8FAFC]">
          Maintenance Intelligence Graph
        </h1>
        <p className="mt-1 text-sm text-[#94A3B8]">
          {node_count.toLocaleString()} nodes · {edge_count.toLocaleString()} edges · Click a node to illuminate relationships
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2 !p-3" hover={false}>
          <GraphViz nodes={visualization.nodes} links={visualization.links} />
          <div className="mt-3 flex flex-wrap gap-4 px-2 text-[10px] text-[#94A3B8]">
            {LEGEND.map(({ label, color }) => (
              <span key={label} className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ background: color }} />
                {label}
              </span>
            ))}
          </div>
        </GlassCard>

        <div className="space-y-4">
          <GlassCard ai>
            <h2 className="mb-3 text-sm font-semibold text-[#F8FAFC]">Root Cause Chains</h2>
            <div className="space-y-3">
              {root_causes.slice(0, 5).map((rc) => (
                <div
                  key={rc.root_cause}
                  className="rounded-lg border border-[#1F2430] bg-[#08090D]/60 p-3"
                >
                  <p className="text-[10px] font-semibold uppercase text-[#8B5CF6]">
                    {rc.root_cause}
                  </p>
                  <p className="mt-2 text-sm text-[#F8FAFC]">
                    {rc.chain_example.join(" → ")}
                  </p>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard>
            <h2 className="mb-3 text-sm font-semibold text-[#F8FAFC]">
              Central Issues
            </h2>
            <div className="space-y-2">
              {top_central_issues.map((item) => (
                <div key={item.issue} className="flex justify-between text-sm">
                  <span className="text-[#94A3B8]">{item.issue}</span>
                  <span className="font-mono text-[#8B5CF6]">{item.score}</span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
