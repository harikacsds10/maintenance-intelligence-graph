"use client";

import { Bot, ChevronLeft, ChevronRight, Send, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { postAPI } from "@/lib/api";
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
  const [collapsed, setCollapsed] = useState(false);
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState<string | null>(null);

  async function ask(q: string) {
    if (!q.trim()) return;
    setLoading(true);
    setAnswer(null);
    try {
      const res = await postAPI<{ answer: string; source: string }>("/api/copilot", {
        query: q,
      });
      setAnswer(res.answer);
      setSource(res.source);
    } catch {
      setAnswer("Backend unavailable. Run ./start.sh from the project root.");
      setSource("error");
    } finally {
      setLoading(false);
    }
  }

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        className="fixed right-0 top-1/2 z-40 flex -translate-y-1/2 items-center gap-1 rounded-l-lg border border-r-0 border-[#8B5CF6]/30 bg-[#111318]/95 px-2 py-4 text-[#8B5CF6] backdrop-blur-md transition hover:bg-[#8B5CF6]/10"
        aria-label="Open Operations Copilot"
      >
        <ChevronLeft className="h-4 w-4" />
        <Bot className="h-5 w-5" />
      </button>
    );
  }

  return (
    <aside className="fixed right-0 top-0 z-40 flex h-full w-[380px] flex-col border-l border-[#1F2430] bg-[#111318]/80 backdrop-blur-xl">
      <div className="flex items-center justify-between border-b border-[#1F2430] px-4 py-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#8B5CF6]/20">
            <Bot className="h-4 w-4 text-[#8B5CF6]" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#F8FAFC]">Operations Copilot</p>
            <p className="text-[10px] text-[#94A3B8]">AI · 100K work orders</p>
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
              {source && (
                <p className="mt-4 text-[10px] text-[#94A3B8]">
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
