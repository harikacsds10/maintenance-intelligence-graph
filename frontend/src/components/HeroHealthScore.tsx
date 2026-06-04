"use client";

import { motion, useMotionValueEvent, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

interface HeroHealthScoreProps {
  score: number;
  delta?: number;
}

export function HeroHealthScore({ score, delta = 3 }: HeroHealthScoreProps) {
  const spring = useSpring(0, { stiffness: 40, damping: 20 });
  const [display, setDisplay] = useState(0);

  useMotionValueEvent(spring, "change", (v) => setDisplay(Math.round(v)));

  useEffect(() => {
    spring.set(score);
  }, [score, spring]);

  return (
    <div className="flex flex-col items-center py-8 md:py-10">
      <div className="mb-2 h-px w-48 bg-gradient-to-r from-transparent via-[#1F2430] to-transparent" />
      <p className="text-xs font-medium uppercase tracking-[0.25em] text-[#94A3B8]">
        Portfolio Health
      </p>
      <motion.div
        className="health-pulse relative my-4"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div className="absolute inset-0 scale-150 rounded-full bg-[#8B5CF6]/20 blur-3xl" />
        <span className="relative block text-7xl font-bold tabular-nums tracking-tight text-[#F8FAFC] md:text-8xl ai-glow-text">
          {display}
        </span>
      </motion.div>
      <p className="max-w-md text-center text-sm text-[#94A3B8]">
        Predictive maintenance intelligence across 100,000+ simulated work orders
      </p>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-3 flex items-center gap-1.5 text-sm font-medium text-[#22C55E]"
      >
        ↑ +{delta} This Month
      </motion.p>
      <div className="mt-2 h-px w-48 bg-gradient-to-r from-transparent via-[#1F2430] to-transparent" />
    </div>
  );
}
