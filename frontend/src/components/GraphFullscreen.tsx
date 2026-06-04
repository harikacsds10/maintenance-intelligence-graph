"use client";

import { Maximize2, Minimize2 } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface GraphFullscreenProps {
  children: React.ReactNode;
}

export function GraphFullscreen({ children }: GraphFullscreenProps) {
  const [fullscreen, setFullscreen] = useState(false);

  return (
    <div
      className={cn(
        "relative",
        fullscreen && "fixed inset-0 z-50 flex flex-col bg-[#08090D] p-4 md:p-6"
      )}
    >
      <button
        type="button"
        onClick={() => setFullscreen(!fullscreen)}
        className="absolute right-3 top-3 z-10 flex items-center gap-2 rounded-lg border border-[#1F2430] bg-[#111318]/90 px-3 py-1.5 text-xs text-[#94A3B8] backdrop-blur transition hover:border-[#8B5CF6]/40 hover:text-[#F8FAFC]"
      >
        {fullscreen ? (
          <>
            <Minimize2 className="h-3.5 w-3.5" /> Exit fullscreen
          </>
        ) : (
          <>
            <Maximize2 className="h-3.5 w-3.5" /> Fullscreen
          </>
        )}
      </button>
      <div className={cn("min-h-[480px] flex-1", fullscreen && "min-h-0")}>{children}</div>
    </div>
  );
}
