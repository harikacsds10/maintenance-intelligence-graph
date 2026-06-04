"use client";

import Link from "next/link";
import { useRole } from "@/lib/role-context";

export function RoleBadge() {
  const { role, propertyId, clearRole } = useRole();

  if (!role) {
    return (
      <Link
        href="/login"
        className="rounded-full border border-[#8B5CF6]/40 px-3 py-1 text-[10px] text-[#8B5CF6] hover:bg-[#8B5CF6]/10"
      >
        Sign in (demo roles)
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2 rounded-full border border-[#1F2430] bg-[#111318] px-3 py-1 text-[10px]">
      <span className="text-[#8B5CF6]">
        {role === "director" ? "Regional Director" : `Property Manager · ${propertyId}`}
      </span>
      <button type="button" onClick={clearRole} className="text-[#94A3B8] hover:text-[#F8FAFC]">
        Switch
      </button>
    </div>
  );
}
