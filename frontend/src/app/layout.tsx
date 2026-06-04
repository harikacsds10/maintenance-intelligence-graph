import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Sidebar } from "@/components/Sidebar";
import { CopilotPanel } from "@/components/CopilotPanel";
import { MobileNav } from "@/components/MobileNav";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Maintenance Intelligence Graph",
  description: "Mission control for building operations — predictive maintenance AI",
  openGraph: {
    title: "Maintenance Intelligence Graph",
    description: "Predictive maintenance across 100K+ work orders",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full font-sans antialiased`}
    >
      <body className="bg-mission min-h-full font-sans text-[#F8FAFC]">
        <Sidebar />
        <main className="min-h-screen pb-16 md:pb-0 md:pl-56">{children}</main>
        <CopilotPanel />
        <MobileNav />
      </body>
    </html>
  );
}
