"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { Recommendation } from "@/lib/api";

interface RecommendationFeedProps {
  recommendations: Recommendation[];
}

function confidence(priority: string): number {
  if (priority === "high") return 92;
  if (priority === "medium") return 78;
  return 65;
}

export function RecommendationFeed({ recommendations }: RecommendationFeedProps) {
  return (
    <div className="space-y-4">
      {recommendations.map((r, i) => (
        <motion.div
          key={r.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1, duration: 0.4 }}
          className="glass glass-ai rounded-xl p-5"
        >
          <div className="flex items-start gap-3">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#8B5CF6]" />
            <div className="flex-1">
              <p className="font-medium text-[#F8FAFC]">{r.action}</p>
              <p className="mt-1 text-xs text-[#94A3B8]">{r.rationale}</p>

              <div className="mt-4 grid grid-cols-3 gap-4 text-xs">
                <div>
                  <p className="text-[#94A3B8]">Est. Cost</p>
                  <p className="mt-0.5 font-semibold text-[#F8FAFC]">
                    {formatCurrency(r.estimated_savings * 0.15)}
                  </p>
                </div>
                <div>
                  <p className="text-[#94A3B8]">Potential Savings</p>
                  <p className="mt-0.5 font-semibold text-[#22C55E]">
                    {formatCurrency(r.estimated_savings)}
                  </p>
                </div>
                <div>
                  <p className="text-[#94A3B8]">Confidence</p>
                  <p className="mt-0.5 font-semibold text-[#8B5CF6]">
                    {confidence(r.priority)}%
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {["View Analysis", "View Impact", "Schedule Action"].map((label) => (
                  <button
                    key={label}
                    type="button"
                    className="rounded-lg border border-[#1F2430] bg-[#111318]/80 px-3 py-1.5 text-xs text-[#94A3B8] transition hover:border-[#8B5CF6]/40 hover:text-[#F8FAFC]"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
