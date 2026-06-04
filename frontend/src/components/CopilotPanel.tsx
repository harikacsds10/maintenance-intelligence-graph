"use client";

import { Bot, ChevronLeft, ChevronRight, Send, Sparkles } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { postAPI } from "@/lib/api";
import { COPILOT_ASK_EVENT } from "@/lib/copilot-events";
import { cn } from "@/lib/utils";

const PROMPTS = [
  "Why is Building C at risk?",
  "Show recurring maintenance patterns",
  "Predict next month's issues",
  "Generate preventative maintenance plan",
];

function TypingText({ text }: { text: string }) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    setDisplayed("");
    setDone(false);
    let i = 0;
    const interval = setInterval(() => {
      if (i <= text.length) {
        setDisplayed(text.slice(0, i));
        i++;
      } else {
        setDone(true);
        clearInterval(interval);
      }
    }, 12);
    return () => clearInterval(interval);
  }, [text]);

  return (
    <span className={cn(!done && "typing-cursor")}>
      {displayed.split("\n").map((line, idx) => (
        <span key={idx}>
          {line.replace(/\*\*(.*?)\*\*/g, "$1")}
          {idx < displayed.split("\n").length - 1 && <br />}
        </span>
      ))}
    </span>
  );
}

export function CopilotPanel() {
  const [collapsed, setCollapsed] = useState(true);
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [citations, setCitations] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState<string | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    setCollapsed(!mq.matches);
    const fn = () => setCollapsed(!mq.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);

  const ask = useCallback(async (q: string) => {
    if (!q.trim()) return;
    setCollapsed(false);
    setLoading(true);
    setAnswer(null);
    setCitations([]);
    try {
      const res = await postAPI<{
        answer: string;
        source: string;
        citations?: string[];
      }>("/api/copilot", { query: q });
      setAnswer(res.answer);
      setSource(res.source);
      setCitations(res.citations ?? []);
    } catch {
      setAnswer("Could not reach the copilot API. Refresh the page or redeploy.");
      setSource("error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ query: string }>).detail;
      if (detail?.query) {
        setQuery(detail.query);
        ask(detail.query);
      }
    };
    window.addEventListener(COPILOT_ASK_EVENT, handler);
    return () => window.removeEventListener(COPILOT_ASK_EVENT, handler);
  }, [ask]);

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full border border-[#8B5CF6]/40 bg-[#111318]/95 px-4 py-3 text-sm text-[#8B5CF6] shadow-lg backdrop-blur-md transition hover:bg-[#8B5CF6]/15 lg:bottom-auto lg:right-0 lg:top-1/2 lg:-translate-y-1/2 lg:rounded-l-lg lg:rounded-r-none lg:px-2 lg:py-4"
        aria-label="Open Operations Copilot"
      >
        <ChevronLeft className="hidden h-4 w-4 lg:block" />
        <Bot className="h-5 w-5" />
        <span className="lg:hidden">Copilot</span>
      </button>
    );
  }

  return (
    <aside className="fixed inset-y-0 right-0 z-40 flex w-full flex-col border-l border-[#1F2430] bg-[#111318]/95 backdrop-blur-xl sm:w-[380px]">
      <div className="flex items-center justify-between border-b border-[#1F2430] px-4 py-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#8B5CF6]/20">
            <Bot className="h-4 w-4 text-[#8B5CF6]" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#F8FAFC]">Operations Copilot</p>
            <p className="text-[10px] tracking-wide text-[#94A3B8]">AI · 100K work orders</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#1F2430] hover:text-[#F8FAFC]"
          aria-label="Collapse copilot"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-[#1F2430] p-3">
        {PROMPTS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => {
              setQuery(p);
              ask(p);
            }}
            className="rounded-full border border-[#1F2430] px-2.5 py-1 text-[10px] text-[#94A3B8] transition hover:border-[#8B5CF6]/40 hover:text-[#8B5CF6]"
          >
            {p}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <AnimatePresence mode="wait">
          {!answer && !loading && (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex h-full flex-col items-center justify-center text-center"
            >
              <Sparkles className="mb-3 h-8 w-8 text-[#8B5CF6]/40" />
              <p className="text-xs text-[#94A3B8]">
                Ask about risk, patterns, or recommendations
              </p>
            </motion.div>
          )}
          {loading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 text-sm text-[#8B5CF6]"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#8B5CF6]" />
              Analyzing operational graph…
            </motion.div>
          )}
          {answer && !loading && (
            <motion.div
              key="answer"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm leading-relaxed text-[#F8FAFC]"
            >
              <TypingText text={answer} />
              {citations.length > 0 && (
                <div className="mt-4 space-y-1 rounded-lg border border-[#1F2430] bg-[#08090D]/60 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8B5CF6]">
                    Sources
                  </p>
                  {citations.map((c, i) => (
                    <p key={i} className="text-[10px] text-[#94A3B8]">
                      {c}
                    </p>
                  ))}
                </div>
              )}
              {source && (
                <p className="mt-3 text-[10px] text-[#94A3B8]">
                  {source === "openai" ? "GPT-4o-mini" : "Intelligence engine"}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(query);
        }}
        className="border-t border-[#1F2430] p-3"
      >
        <div className="flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask the copilot…"
            className="flex-1 rounded-lg border border-[#1F2430] bg-[#08090D] px-3 py-2 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#8B5CF6]/50 focus:outline-none focus:ring-1 focus:ring-[#8B5CF6]/30"
          />
          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center rounded-lg bg-[#8B5CF6] px-3 py-2 text-white transition hover:bg-[#7C3AED] disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </aside>
  );
}
