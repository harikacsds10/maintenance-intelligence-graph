"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Home, LayoutDashboard, MapPin, Calculator } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", icon: Home, label: "Home" },
  { href: "/dashboard", icon: LayoutDashboard, label: "Ops" },
  { href: "/map", icon: MapPin, label: "Map" },
  { href: "/predictions", icon: Activity, label: "Risk" },
  { href: "/simulator", icon: Calculator, label: "Cost" },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 flex border-t border-[#1F2430] bg-[#111318]/95 backdrop-blur-md md:hidden">
      {links.map(({ href, icon: Icon, label }) => (
        <Link
          key={href}
          href={href}
          className={cn(
            "flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px]",
            pathname === href ? "text-[#8B5CF6]" : "text-[#94A3B8]"
          )}
        >
          <Icon className="h-5 w-5" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
