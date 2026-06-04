"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, Globe } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { useRole } from "@/lib/role-context";

export default function LoginPage() {
  const { setRole } = useRole();
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center p-6 pb-24">
      <GlassCard className="w-full max-w-md">
        <h1 className="text-xl font-bold text-[#F8FAFC]">Demo sign-in</h1>
        <p className="mt-2 text-sm text-[#94A3B8]">
          No password — pick a role to see how views change. Data is filtered client-side.
        </p>

        <div className="mt-8 space-y-3">
          <button
            type="button"
            onClick={() => {
              setRole("director");
              router.push("/dashboard");
            }}
            className="flex w-full items-center gap-3 rounded-lg border border-[#8B5CF6]/40 bg-[#8B5CF6]/10 px-4 py-4 text-left transition hover:bg-[#8B5CF6]/20"
          >
            <Globe className="h-6 w-6 text-[#8B5CF6]" />
            <div>
              <p className="font-semibold text-[#F8FAFC]">Regional Operations Director</p>
              <p className="text-xs text-[#94A3B8]">Full portfolio · all properties</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setRole("manager", "PROP-002");
              router.push("/dashboard");
            }}
            className="flex w-full items-center gap-3 rounded-lg border border-[#1F2430] px-4 py-4 text-left transition hover:border-[#8B5CF6]/30"
          >
            <Building2 className="h-6 w-6 text-[#94A3B8]" />
            <div>
              <p className="font-semibold text-[#F8FAFC]">Property Manager</p>
              <p className="text-xs text-[#94A3B8]">Single property · PROP-002 only</p>
            </div>
          </button>
        </div>

        <Link href="/" className="mt-6 block text-center text-xs text-[#94A3B8] hover:text-[#8B5CF6]">
          ← Back to project overview
        </Link>
      </GlassCard>
    </div>
  );
}
