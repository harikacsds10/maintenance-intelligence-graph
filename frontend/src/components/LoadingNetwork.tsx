"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const PHASES = [
  "Analyzing Property Network...",
  "Detecting Maintenance Patterns...",
  "Forecasting Operational Risk...",
  "Generating Recommendations...",
];

export function LoadingNetwork() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPhase((p) => (p + 1) % PHASES.length);
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = 320;
    const h = 200;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.scale(dpr, dpr);

    const nodes = Array.from({ length: 12 }, (_, i) => ({
      x: w / 2 + Math.cos((i / 12) * Math.PI * 2) * 70,
      y: h / 2 + Math.sin((i / 12) * Math.PI * 2) * 50,
      phase: i * 0.5,
    }));

    let t = 0;
    let animId: number;

    function draw() {
      if (!ctx) return;
      ctx.fillStyle = "#08090D";
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const pulse = (Math.sin(t * 0.02 + i) + 1) / 2;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(139, 92, 246, ${0.08 + pulse * 0.12})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      for (const n of nodes) {
        const glow = (Math.sin(t * 0.03 + n.phase) + 1) / 2;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 4 + glow * 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(139, 92, 246, ${0.4 + glow * 0.6})`;
        ctx.fill();
      }

      t++;
      animId = requestAnimationFrame(draw);
    }
    draw();
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6">
      <canvas ref={canvasRef} className="rounded-xl" />
      <motion.p
        key={phase}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        className="text-sm text-[#8B5CF6] ai-glow-text"
      >
        {PHASES[phase]}
      </motion.p>
    </div>
  );
}
