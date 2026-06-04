"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { theme } from "@/lib/theme";

interface Node {
  id: string;
  label: string;
  type: string;
  size: number;
}

interface Link {
  source: string;
  target: string;
  relation: string;
  weight?: number;
}

interface GraphVizProps {
  nodes: Node[];
  links: Link[];
}

const TYPE_COLORS: Record<string, string> = {
  Property: theme.nodes.Property,
  Building: theme.nodes.Building,
  Unit: theme.nodes.Unit,
  IssueType: theme.nodes.IssueType,
  Technician: theme.nodes.Technician,
  Equipment: theme.nodes.Equipment,
};

interface SimNode extends Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export function GraphViz({ nodes, links }: GraphVizProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const stateRef = useRef<{ simNodes: SimNode[]; nodeMap: Map<string, SimNode>; t: number } | null>(null);

  const getNeighbors = useCallback(
    (id: string) => {
      const set = new Set<string>([id]);
      for (const l of links) {
        if (l.source === id) set.add(l.target);
        if (l.target === id) set.add(l.source);
      }
      return set;
    },
    [links]
  );

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      const state = stateRef.current;
      if (!canvas || !state) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      let closest: string | null = null;
      let minDist = 20;
      for (const n of state.simNodes) {
        const d = Math.hypot(n.x - x, n.y - y);
        if (d < minDist) {
          minDist = d;
          closest = n.id;
        }
      }
      setSelected((prev) => (prev === closest ? null : closest));
    },
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || nodes.length === 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;

    const simNodes: SimNode[] = nodes.map((n, i) => ({
      ...n,
      x: w / 2 + Math.cos((i / nodes.length) * Math.PI * 2) * (w * 0.32),
      y: h / 2 + Math.sin((i / nodes.length) * Math.PI * 2) * (h * 0.32),
      vx: 0,
      vy: 0,
    }));

    const nodeMap = new Map(simNodes.map((n) => [n.id, n]));
    stateRef.current = { simNodes, nodeMap, t: 0 };

    let animId: number;
    let t = 0;

    function tick() {
      if (!ctx || !stateRef.current) return;
      const highlight = selected ? getNeighbors(selected) : null;

      ctx.fillStyle = "#08090D";
      ctx.fillRect(0, 0, w, h);

      for (const n of simNodes) {
        n.vx += (w / 2 - n.x) * 0.0002;
        n.vy += (h / 2 - n.y) * 0.0002;
      }

      for (let i = 0; i < simNodes.length; i++) {
        for (let j = i + 1; j < simNodes.length; j++) {
          const a = simNodes[i];
          const b = simNodes[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const repulse = 600 / (dist * dist);
          a.vx -= (dx / dist) * repulse;
          a.vy -= (dy / dist) * repulse;
          b.vx += (dx / dist) * repulse;
          b.vy += (dy / dist) * repulse;
        }
      }

      for (const link of links) {
        const s = nodeMap.get(link.source);
        const tgt = nodeMap.get(link.target);
        if (!s || !tgt) continue;
        const dx = tgt.x - s.x;
        const dy = tgt.y - s.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = (dist - 90) * 0.0018;
        s.vx += (dx / dist) * force;
        s.vy += (dy / dist) * force;
        tgt.vx -= (dx / dist) * force;
        tgt.vy -= (dy / dist) * force;
      }

      for (const n of simNodes) {
        n.vx *= 0.88;
        n.vy *= 0.88;
        n.x = Math.max(24, Math.min(w - 24, n.x + n.vx));
        n.y = Math.max(24, Math.min(h - 24, n.y + n.vy));
      }

      // Animated edges
      for (const link of links) {
        const s = nodeMap.get(link.source);
        const tgt = nodeMap.get(link.target);
        if (!s || !tgt) continue;

        const bothVisible =
          !highlight || (highlight.has(link.source) && highlight.has(link.target));
        const fade = bothVisible ? 1 : 0.08;
        const pulse = (Math.sin(t * 0.04 + s.x * 0.01) + 1) / 2;

        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(tgt.x, tgt.y);
        ctx.strokeStyle = bothVisible
          ? `rgba(139, 92, 246, ${0.15 + pulse * 0.25})`
          : `rgba(31, 36, 48, ${fade})`;
        ctx.lineWidth = bothVisible ? 1.2 : 0.5;
        ctx.stroke();
      }

      for (const n of simNodes) {
        const isHighlighted = !highlight || highlight.has(n.id);
        const isSelected = n.id === selected;
        const r =
          n.type === "IssueType"
            ? 10 + (isSelected ? 4 : 0)
            : 5 + (isSelected ? 3 : 0);

        let color = TYPE_COLORS[n.type] ?? "#64748b";
        if (n.type === "IssueType" && (n.size ?? 0) > 500) {
          color = theme.nodes.Critical;
        }

        const alpha = isHighlighted ? 1 : 0.12;

        if (isSelected || (isHighlighted && highlight)) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, r + 6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(139, 92, 246, ${0.15 + Math.sin(t * 0.05) * 0.08})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fillStyle =
          color +
          Math.round(alpha * 255)
            .toString(16)
            .padStart(2, "0");
        ctx.fill();

        if (isHighlighted && (n.type === "IssueType" || n.type === "Building" || isSelected)) {
          ctx.fillStyle = `rgba(248, 250, 252, ${alpha * 0.9})`;
          ctx.font = "10px system-ui, sans-serif";
          ctx.fillText(n.label, n.x + r + 4, n.y + 3);
        }
      }

      t++;
      stateRef.current.t = t;
      animId = requestAnimationFrame(tick);
    }

    tick();
    return () => cancelAnimationFrame(animId);
  }, [nodes, links, selected, getNeighbors]);

  return (
    <canvas
      ref={canvasRef}
      onClick={handleClick}
      className="h-full w-full cursor-crosshair rounded-xl"
      style={{ minHeight: 480 }}
    />
  );
}
