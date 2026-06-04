"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { CopilotPanel } from "@/components/CopilotPanel";
import { MobileNav } from "@/components/MobileNav";

const MINIMAL = ["/", "/login"];

export function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const minimal = MINIMAL.includes(pathname);

  if (minimal) {
    return <>{children}</>;
  }

  return (
    <>
      <Sidebar />
      <main className="min-h-screen pb-16 md:pb-0 md:pl-56">{children}</main>
      <CopilotPanel />
      <MobileNav />
    </>
  );
}
