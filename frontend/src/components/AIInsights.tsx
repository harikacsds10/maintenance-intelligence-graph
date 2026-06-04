"use client";

import { motion } from "framer-motion";
import { AlertTriangle, DollarSign, Zap } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface AIInsight {
  icon: "warning" | "zap" | "money";
  text: string;
}

interface AIInsightsProps {
  hvacChange: number;
  unitsAtRisk: number;
  potentialSavings: number;
  buildingLabel?: string;
}

const icons = {
  warning: AlertTriangle,
  zap: Zap,
  money: DollarSign,
};

export function AIInsights({
  hvacChange,
  unitsAtRisk,
  potentialSavings,
  buildingLabel = "Building B",
}: AIInsightsProps) {
  const insights: AIInsight[] = [
    {
      icon: "warning",
      text: `${buildingLabel} HVAC failures increasing ${Math.abs(hvacChange).toFixed(0)}%`,
    },
    {
      icon: "zap",
      text: `${unitsAtRisk} units likely to require service`,
    },
    {
      icon: "money",
      text: `Potential savings: ${formatCurrency(potentialSavings)}`,
    },
  ];

  return (
    <div className="mx-auto grid max-w-3xl gap-3 sm:grid-cols-3">
      {insights.map((insight, i) => {
        const Icon = icons[insight.icon];
        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + i * 0.15, duration: 0.45 }}
            className="glass glass-ai flex items-start gap-3 rounded-lg px-4 py-3"
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#8B5CF6]" />
            <p className="text-sm leading-snug text-[#F8FAFC]">{insight.text}</p>
          </motion.div>
        );
      })}
    </div>
  );
}
