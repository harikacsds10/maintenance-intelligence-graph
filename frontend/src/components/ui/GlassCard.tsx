"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  ai?: boolean;
  hover?: boolean;
}

export function GlassCard({ children, className, ai = false, hover = true }: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={cn(
        "glass rounded-xl p-5",
        ai && "glass-ai",
        !hover && "hover:transform-none hover:shadow-none",
        className
      )}
    >
      {children}
    </motion.div>
  );
}
