export function DemoBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22C55E]/30 bg-[#22C55E]/10 px-3 py-1 text-[10px] font-medium uppercase tracking-wider text-[#22C55E]">
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22C55E] opacity-50" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
      </span>
      Live demo · Synthetic portfolio data
    </span>
  );
}
