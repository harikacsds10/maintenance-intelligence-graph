import { cn } from "@/lib/utils";

interface KpiCardProps {
  label: string;
  value: string | number;
  sub?: string;
  trend?: number;
  accent?: "emerald" | "amber" | "rose" | "sky";
}

const accentMap = {
  emerald: "from-emerald-500/20 to-emerald-500/5 border-emerald-500/30 text-emerald-300",
  amber: "from-amber-500/20 to-amber-500/5 border-amber-500/30 text-amber-300",
  rose: "from-rose-500/20 to-rose-500/5 border-rose-500/30 text-rose-300",
  sky: "from-sky-500/20 to-sky-500/5 border-sky-500/30 text-sky-300",
};

export function KpiCard({ label, value, sub, trend, accent = "emerald" }: KpiCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border bg-gradient-to-br p-5",
        accentMap[accent]
      )}
    >
      <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className="mt-2 text-3xl font-bold text-white">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
      {trend !== undefined && (
        <p
          className={cn(
            "mt-2 text-xs font-medium",
            trend >= 0 ? "text-rose-400" : "text-emerald-400"
          )}
        >
          {trend >= 0 ? "↑" : "↓"} {Math.abs(trend).toFixed(1)}% vs prior quarter
        </p>
      )}
    </div>
  );
}
