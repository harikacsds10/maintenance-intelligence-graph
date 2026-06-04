"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { riskColor } from "@/lib/theme";
import { formatCurrency } from "@/lib/utils";
import type { BuildingRisk } from "@/lib/api";

interface RiskHeatMapProps {
  buildings: BuildingRisk[];
  onSelectBuilding?: (building: BuildingRisk) => void;
}

export function RiskHeatMap({ buildings, onSelectBuilding }: RiskHeatMapProps) {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {buildings.map((b, i) => {
        const color = riskColor(b.risk_score);
        const intensity = Math.min(b.risk_score / 100, 1);
        const isHovered = hovered === b.building_id;

        return (
          <motion.button
            type="button"
            key={b.building_id}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ scale: 1.03 }}
            onClick={() => onSelectBuilding?.(b)}
            onMouseEnter={() => setHovered(b.building_id)}
            onMouseLeave={() => setHovered(null)}
            className="group relative cursor-pointer overflow-hidden rounded-xl border border-[#1F2430] p-4 text-left transition-shadow hover:shadow-lg hover:ring-1 hover:ring-[#8B5CF6]/30"
            style={{
              background: `linear-gradient(135deg, ${color}${Math.round(intensity * 40 + 10)
                .toString(16)
                .padStart(2, "0")} 0%, #111318 100%)`,
            }}
          >
            <p className="text-[10px] font-medium uppercase tracking-wider text-[#94A3B8]">
              {b.property_id}
            </p>
            <p className="mt-1 text-lg font-semibold text-[#F8FAFC]">{b.label}</p>
            <p className="mt-2 text-2xl font-bold tabular-nums" style={{ color }}>
              {b.risk_score}
            </p>
            <p className="mt-2 text-[10px] text-[#8B5CF6] opacity-0 transition group-hover:opacity-100">
              Click for unit drill-down →
            </p>

            {isHovered && (
              <div className="absolute inset-0 flex flex-col justify-end bg-[#08090D]/92 p-4">
                <p className="text-[10px] uppercase tracking-wider text-[#94A3B8]">Risk Score</p>
                <p className="font-bold" style={{ color }}>
                  {b.risk_score}
                </p>
                <p className="mt-2 text-[10px] text-[#94A3B8]">Open Work Orders</p>
                <p className="text-sm text-[#F8FAFC]">{b.total_orders}</p>
                <p className="mt-2 text-[10px] text-[#94A3B8]">Predicted Failures</p>
                <p className="text-sm text-[#F8FAFC]">High HVAC exposure</p>
                <p className="mt-2 text-[10px] text-[#94A3B8]">Est. Cost Impact</p>
                <p className="text-sm text-[#F8FAFC]">{formatCurrency(b.avg_cost * 12)}</p>
              </div>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
