"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  GitBranch,
  LineChart,
  Map,
  Shield,
  Sparkles,
} from "lucide-react";
import dataMeta from "@/data/data_meta.json";

const steps = [
  {
    title: "Ingest work orders",
    body: "100K+ maintenance events across properties, buildings, units, technicians, and issue types.",
  },
  {
    title: "Run intelligence pipeline",
    body: "XGBoost predicts unit failure risk. Prophet forecasts volume. HDBSCAN finds recurring patterns. NetworkX maps root causes.",
  },
  {
    title: "Act before failures",
    body: "Mission Control surfaces risk, AI recommendations, and an Operations Copilot with cited answers.",
  },
];

const stack = ["Next.js", "FastAPI", "XGBoost", "Prophet", "NetworkX", "Neo4j-ready", "OpenAI"];

export function LandingPage() {
  return (
    <div className="min-h-screen pb-20 md:pb-8">
      <section className="relative overflow-hidden px-6 py-20 text-center md:py-28">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.12),transparent_70%)]" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-[10px] font-medium uppercase tracking-[0.35em] text-[#8B5CF6]">
            Maintenance Intelligence Graph
          </p>
          <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-bold tracking-tight text-[#F8FAFC] md:text-5xl">
            Mission control for building operations
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-[#94A3B8]">
            AI-powered predictive maintenance that learns from work order history, maps issue
            relationships, and recommends proactive fixes before residents call again.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-6 py-3 text-sm font-semibold text-white hover:bg-[#7C3AED]"
            >
              Enter Mission Control <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-[#1F2430] px-6 py-3 text-sm text-[#94A3B8] hover:text-[#F8FAFC]"
            >
              Demo sign-in (roles)
            </Link>
          </div>
          {dataMeta.is_validated_sample && (
            <p className="mt-6 text-xs text-[#22C55E]">{dataMeta.validated_sample_label}</p>
          )}
        </motion.div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-12">
        <h2 className="text-center text-sm font-semibold uppercase tracking-wider text-[#94A3B8]">
          What it does
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            { icon: LineChart, title: "Predict failures", desc: "Unit-level 60-day risk scores from XGBoost." },
            { icon: GitBranch, title: "Map root causes", desc: "Graph analytics links corrosion → leaks → mold." },
            { icon: Bot, title: "AI copilot", desc: "Ask why Building B is hot — get cited answers." },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass rounded-xl p-6">
              <Icon className="h-8 w-8 text-[#8B5CF6]" />
              <h3 className="mt-4 font-semibold text-[#F8FAFC]">{title}</h3>
              <p className="mt-2 text-sm text-[#94A3B8]">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-12">
        <h2 className="text-center text-sm font-semibold uppercase tracking-wider text-[#94A3B8]">
          How it works
        </h2>
        <div className="mt-8 space-y-6">
          {steps.map((s, i) => (
            <div key={s.title} className="flex gap-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#8B5CF6]/20 text-sm font-bold text-[#8B5CF6]">
                {i + 1}
              </span>
              <div>
                <h3 className="font-semibold text-[#F8FAFC]">{s.title}</h3>
                <p className="mt-1 text-sm text-[#94A3B8]">{s.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-12">
        <div className="glass glass-ai rounded-xl p-8">
          <div className="flex items-start gap-3">
            <Shield className="h-6 w-6 shrink-0 text-[#22C55E]" />
            <div>
              <h3 className="font-semibold text-[#F8FAFC]">Data & validation</h3>
              <p className="mt-2 text-sm text-[#94A3B8]">
                The live demo runs on a <strong className="text-[#F8FAFC]">synthetic portfolio</strong> of{" "}
                {dataMeta.portfolio_records.toLocaleString()} work orders for ML training and graph
                simulation. We also validate the pipeline architecture against{" "}
                <strong className="text-[#22C55E]">
                  {dataMeta.validated_records.toLocaleString()} sample real maintenance logs
                </strong>{" "}
                ({dataMeta.validated_source}).
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-12">
        <h2 className="text-center text-sm font-semibold uppercase tracking-wider text-[#94A3B8]">
          Platform sections
        </h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { href: "/dashboard", label: "Mission Control", icon: Sparkles },
            { href: "/map", label: "Portfolio Map", icon: Map },
            { href: "/predictions", label: "Forecast & Risk", icon: LineChart },
            { href: "/simulator", label: "Cost Simulator", icon: LineChart },
            { href: "/graph", label: "Intelligence Graph", icon: GitBranch },
          ].map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="glass flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-[#94A3B8] hover:text-[#8B5CF6]"
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </div>
      </section>

      <section className="px-6 py-8 text-center">
        <p className="text-xs text-[#94A3B8]">Built with</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {stack.map((t) => (
            <span
              key={t}
              className="rounded-full border border-[#1F2430] px-3 py-1 text-[10px] text-[#94A3B8]"
            >
              {t}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
