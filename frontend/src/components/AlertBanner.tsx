"use client";

import { AlertTriangle, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { dispatchCopilotAsk } from "@/lib/copilot-events";

interface AlertBannerProps {
  hvacChange: number;
  unitsAtRisk: number;
  buildingLabel: string;
}

export function AlertBanner({ hvacChange, unitsAtRisk, buildingLabel }: AlertBannerProps) {
  if (hvacChange <= 10 && unitsAtRisk < 10) return null;

  const query = `Why is ${buildingLabel} at elevated HVAC and maintenance risk? Explain the root cause chain.`;

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6 flex flex-col gap-3 rounded-xl border border-[#FACC15]/25 bg-[#FACC15]/5 px-4 py-3 sm:flex-row sm:items-center"
    >
      <AlertTriangle className="h-5 w-5 shrink-0 text-[#FACC15]" />
      <p className="flex-1 text-sm text-[#F8FAFC]">
        HVAC failures up {hvacChange.toFixed(0)}% · {buildingLabel} elevated · {unitsAtRisk}{" "}
        units likely need service next month
      </p>
      <button
        type="button"
        onClick={() => dispatchCopilotAsk(query)}
        className="flex shrink-0 items-center gap-1 text-sm font-medium text-[#8B5CF6] transition hover:text-[#A78BFA]"
      >
        Explain Why <ArrowRight className="h-4 w-4" />
      </button>
    </motion.div>
  );
}
