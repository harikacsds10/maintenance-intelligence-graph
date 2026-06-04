"use client";

import { useMemo } from "react";
import { riskColor } from "@/lib/theme";
import type { BuildingRisk } from "@/lib/api";

interface PortfolioMapProps {
  buildings: BuildingRisk[];
  onSelect?: (b: BuildingRisk) => void;
}

/** Mapbox-style portfolio map — uses Mapbox when token set, else interactive grid fallback */
export function PortfolioMap({ buildings, onSelect }: PortfolioMapProps) {
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

  const positioned = useMemo(() => {
    return buildings.map((b, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const propNum = parseInt(b.property_id.replace(/\D/g, ""), 10) || 1;
      return {
        ...b,
        left: 8 + col * 22 + (propNum % 3) * 2,
        top: 12 + row * 18,
      };
    });
  }, [buildings]);

  if (token) {
    return (
      <MapboxEmbed token={token} buildings={buildings} onSelect={onSelect} />
    );
  }

  return (
    <div className="relative min-h-[420px] overflow-hidden rounded-xl border border-[#1F2430] bg-[#08090D]">
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(#1F2430 1px, transparent 1px), linear-gradient(90deg, #1F2430 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      <p className="absolute left-4 top-4 z-10 rounded bg-[#111318]/90 px-2 py-1 text-[10px] text-[#94A3B8]">
        Portfolio map (add NEXT_PUBLIC_MAPBOX_TOKEN for satellite view)
      </p>
      {positioned.map((b) => (
        <button
          key={b.building_id}
          type="button"
          onClick={() => onSelect?.(b)}
          title={`${b.label} — risk ${b.risk_score}`}
          className="absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-lg border text-[8px] font-bold transition hover:scale-110 hover:z-20"
          style={{
            left: `${b.left}%`,
            top: `${b.top}%`,
            borderColor: riskColor(b.risk_score),
            backgroundColor: `${riskColor(b.risk_score)}22`,
            color: riskColor(b.risk_score),
            boxShadow: `0 0 20px ${riskColor(b.risk_score)}44`,
          }}
        >
          {b.label.replace("Building ", "B")}
        </button>
      ))}
      <div className="absolute bottom-4 right-4 flex gap-2 text-[10px] text-[#94A3B8]">
        <span>Low</span>
        <div className="h-2 w-16 rounded bg-gradient-to-r from-[#22C55E] via-[#FACC15] to-[#EF4444]" />
        <span>Critical</span>
      </div>
    </div>
  );
}

function MapboxEmbed({
  token,
  buildings,
  onSelect,
}: {
  token: string;
  buildings: BuildingRisk[];
  onSelect?: (b: BuildingRisk) => void;
}) {
  const center = "-73.985,40.748";
  const markers = buildings
    .slice(0, 12)
    .map((b, i) => {
      const lng = -74.01 + (i % 4) * 0.02;
      const lat = 40.72 + Math.floor(i / 4) * 0.02;
      const color = riskColor(b.risk_score).replace("#", "");
      return `pin-s+${color}(${lng},${lat})`;
    })
    .join(",");

  const src = `https://api.mapbox.com/styles/v1/mapbox/dark-v11/static/${markers}/${center},11,0/800x420@2x?access_token=${token}`;

  return (
    <div className="relative min-h-[420px] overflow-hidden rounded-xl border border-[#1F2430]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="Portfolio risk map" className="h-full w-full object-cover" />
      <div className="absolute bottom-0 left-0 right-0 flex flex-wrap gap-2 bg-[#08090D]/80 p-3">
        {buildings.slice(0, 6).map((b) => (
          <button
            key={b.building_id}
            type="button"
            onClick={() => onSelect?.(b)}
            className="rounded border px-2 py-0.5 text-[10px]"
            style={{ borderColor: riskColor(b.risk_score), color: riskColor(b.risk_score) }}
          >
            {b.label} ({b.risk_score})
          </button>
        ))}
      </div>
    </div>
  );
}
