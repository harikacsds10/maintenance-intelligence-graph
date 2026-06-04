"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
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
  const [modal, setModal] = useState<{
    type: "analysis" | "impact" | "schedule";
    rec: Recommendation;
  } | null>(null);

  return (
    <>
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
                    <p className="text-[10px] uppercase tracking-wider text-[#94A3B8]">
                      Est. Cost
                    </p>
                    <p className="mt-0.5 font-semibold text-[#F8FAFC]">
                      {formatCurrency(r.estimated_savings * 0.15)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[#94A3B8]">
                      Potential Savings
                    </p>
                    <p className="mt-0.5 font-semibold text-[#22C55E]">
                      {formatCurrency(r.estimated_savings)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-[#94A3B8]">
                      Confidence
                    </p>
                    <p className="mt-0.5 font-semibold text-[#8B5CF6]">
                      {confidence(r.priority)}%
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setModal({ type: "analysis", rec: r })}
                    className="rounded-lg border border-[#1F2430] bg-[#111318]/80 px-3 py-1.5 text-xs text-[#94A3B8] transition hover:border-[#8B5CF6]/40 hover:text-[#F8FAFC]"
                  >
                    View Analysis
                  </button>
                  <button
                    type="button"
                    onClick={() => setModal({ type: "impact", rec: r })}
                    className="rounded-lg border border-[#1F2430] bg-[#111318]/80 px-3 py-1.5 text-xs text-[#94A3B8] transition hover:border-[#8B5CF6]/40 hover:text-[#F8FAFC]"
                  >
                    View Impact
                  </button>
                  <button
                    type="button"
                    onClick={() => setModal({ type: "schedule", rec: r })}
                    className="rounded-lg border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-3 py-1.5 text-xs font-medium text-[#8B5CF6] transition hover:bg-[#8B5CF6]/25"
                  >
                    Schedule Action
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={
          modal?.type === "analysis"
            ? "Analysis"
            : modal?.type === "impact"
              ? "Impact Projection"
              : "Schedule Action"
        }
      >
        {modal && (
          <div className="space-y-4 text-sm text-[#94A3B8]">
            <p className="text-[#F8FAFC]">{modal.rec.action}</p>
            {modal.type === "analysis" && (
              <>
                <p>{modal.rec.rationale}</p>
                <p>
                  Category: <span className="text-[#8B5CF6]">{modal.rec.category}</span> ·
                  Priority: <span className="text-[#FACC15]">{modal.rec.priority}</span>
                </p>
                <p className="rounded-lg border border-[#1F2430] bg-[#08090D]/60 p-3 text-xs">
                  Graph analysis links this action to upstream root causes (pipe corrosion,
                  HVAC degradation) detected via PageRank centrality.
                </p>
              </>
            )}
            {modal.type === "impact" && (
              <ul className="list-inside list-disc space-y-2">
                <li>Risk reduction: {modal.rec.risk_reduction}%</li>
                <li>Estimated savings: {formatCurrency(modal.rec.estimated_savings)}</li>
                <li>Implementation cost: ~{formatCurrency(modal.rec.estimated_savings * 0.15)}</li>
                <li>ROI window: 4–8 weeks (simulated portfolio)</li>
              </ul>
            )}
            {modal.type === "schedule" && (
              <>
                <p>
                  Work order draft created for preventative maintenance queue (demo).
                </p>
                <div className="rounded-lg border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 p-4">
                  <p className="text-xs uppercase tracking-wider text-[#8B5CF6]">Scheduled</p>
                  <p className="mt-1 font-medium text-[#F8FAFC]">
                    Next available window: within 14 days
                  </p>
                  <p className="mt-2 text-xs">Assigned team: Regional HVAC · Priority {modal.rec.priority}</p>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
