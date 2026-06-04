"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  GitBranch,
  LayoutDashboard,
  Map,
  Radio,
} from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Mission Control", icon: LayoutDashboard },
  { href: "/graph", label: "Intelligence Graph", icon: GitBranch },
  { href: "/heatmap", label: "Risk Heat Map", icon: Map },
  { href: "/predictions", label: "Forecast", icon: Activity },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-56 flex-col border-r border-[#1F2430] bg-[#08090D]/95 backdrop-blur-xl md:flex">
      <div className="flex items-center gap-3 border-b border-[#1F2430] px-4 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#8B5CF6]/20 ring-1 ring-[#8B5CF6]/30">
          <Radio className="h-4 w-4 text-[#8B5CF6]" />
        </div>
        <div>
          <p className="text-sm font-semibold text-[#F8FAFC]">MIG</p>
          <p className="text-[10px] text-[#94A3B8]">Operations Graph</p>
        </div>
      </div>
      <nav className="flex-1 space-y-0.5 p-3">
        {nav.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all",
              pathname === href
                ? "bg-[#8B5CF6]/15 text-[#8B5CF6] ring-1 ring-[#8B5CF6]/20"
                : "text-[#94A3B8] hover:bg-[#111318] hover:text-[#F8FAFC]"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </Link>
        ))}
      </nav>
      <div className="border-t border-[#1F2430] p-4">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22C55E] opacity-40" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#22C55E]" />
          </span>
          <p className="text-[10px] text-[#94A3B8]">System live · 100K orders</p>
        </div>
      </div>
    </aside>
  );
}
