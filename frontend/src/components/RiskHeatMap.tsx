"use client";

import { motion } from "framer-motion";
import { riskColor } from "@/lib/theme";
import { formatCurrency } from "@/lib/utils";
import type { BuildingRisk } from "@/lib/api";

interface RiskHeatMapProps {
  buildings: BuildingRisk[];
}

export function RiskHeatMap({ buildings }: RiskHeatMapProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {buildings.map((b, i) => {
        const color = riskColor(b.risk_score);
        const intensity = Math.min(b.risk_score / 100, 1);

        return (
          <motion.div
            key={b.building_id}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ scale: 1.03, zIndex: 10 }}
            className="group relative cursor-default overflow-hidden rounded-xl border border-[#1F2430] p-4 transition-shadow hover:shadow-lg"
            style={{
              background: `linear-gradient(135deg, ${color}${Math.round(intensity * 40 + 10).toString(16).padStart(2, "0")} 0%, #111318 100%)`,
            }}
          >
            <p className="text-xs font-medium uppercase tracking-wider text-[#94A3B8]">
              {b.property_id}
            </p>
            <p className="mt-1 text-lg font-semibold text-[#F8FAFC]">{b.label}</p>
            <p
              className="mt-2 text-2xl font-bold tabular-nums"
              style={{ color }}
            >
              {b.risk_score}
            </p>

            {/* Hover tooltip — weather radar feel */}
            <div className="absolute inset-0 flex flex-col justify-end bg-[#08090D]/90 p-4 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              <p className="text-xs text-[#94A3B8]">Risk Score</p>
              <p className="font-bold" style={{ color }}>{b.risk_score}</p>
              <p className="mt-2 text-xs text-[#94A3B8]">Open Work Orders</p>
              <p className="text-sm text-[#F8FAFC]">{b.total_orders}</p>
              <p className="mt-2 text-xs text-[#94A3B8]">HVAC Share</p>
              <p className="text-sm text-[#F8FAFC]">{b.hvac_pct}%</p>
              <p className="mt-2 text-xs text-[#94A3B8]">Est. Cost Impact</p>
              <p className="text-sm text-[#F8FAFC]">{formatCurrency(b.avg_cost * 12)}</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
