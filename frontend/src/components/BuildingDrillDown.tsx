"use client";

import { Modal } from "@/components/ui/Modal";
import { riskBgClass } from "@/lib/theme";
import type { BuildingRisk, UnitRisk } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";

interface BuildingDrillDownProps {
  building: BuildingRisk | null;
  units: UnitRisk[];
  onClose: () => void;
}

export function BuildingDrillDown({ building, units, onClose }: BuildingDrillDownProps) {
  if (!building) return null;

  const buildingUnits = units
    .filter((u) => u.building_id === building.building_id)
    .sort((a, b) => b.risk_score - a.risk_score)
    .slice(0, 12);

  return (
    <Modal open={!!building} onClose={onClose} title={`${building.property_id} · ${building.label}`}>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[#94A3B8]">Risk Score</p>
          <p className="mt-1 text-2xl font-bold text-[#F8FAFC]">{building.risk_score}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[#94A3B8]">Work Orders</p>
          <p className="mt-1 text-2xl font-bold text-[#F8FAFC]">{building.total_orders}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[#94A3B8]">HVAC Share</p>
          <p className="mt-1 font-semibold text-[#F8FAFC]">{building.hvac_pct}%</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[#94A3B8]">Est. Cost Impact</p>
          <p className="mt-1 font-semibold text-[#F8FAFC]">
            {formatCurrency(building.avg_cost * 12)}
          </p>
        </div>
      </div>

      <h4 className="mb-3 mt-6 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
        Units at risk (60-day forecast)
      </h4>
      <div className="space-y-2">
        {buildingUnits.length === 0 ? (
          <p className="text-sm text-[#94A3B8]">No high-risk units in this building.</p>
        ) : (
          buildingUnits.map((u) => (
            <div
              key={u.unit_id}
              className="flex items-center justify-between rounded-lg border border-[#1F2430] bg-[#08090D]/60 px-3 py-2"
            >
              <div>
                <p className="font-mono text-xs text-[#F8FAFC]">
                  {u.unit_id.split("-").slice(-2).join("-")}
                </p>
                <p className="text-[10px] text-[#94A3B8]">{u.predicted_issue}</p>
              </div>
              <span
                className={`rounded border px-2 py-0.5 text-xs font-bold ${riskBgClass(u.risk_score)}`}
              >
                {u.risk_score}%
              </span>
            </div>
          ))
        )}
      </div>
    </Modal>
  );
}
