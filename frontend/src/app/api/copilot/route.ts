import { NextResponse } from "next/server";
import { answerQuery } from "@/lib/copilot";
import { getInsights } from "@/lib/insights-server";

export async function POST(req: Request) {
  const { query } = (await req.json()) as { query?: string };
  if (!query?.trim()) {
    return NextResponse.json({ error: "query required" }, { status: 400 });
  }

  const insights = getInsights();
  const apiKey = process.env.OPENAI_API_KEY;

  if (apiKey) {
    try {
      const context = [
        `Portfolio health: ${insights.kpis.portfolio_health_score}`,
        `Work orders: ${insights.kpis.total_work_orders}`,
        ...(insights.building_risks?.slice(0, 5).map(
          (b) => `Building ${b.label} risk=${b.risk_score}`
        ) ?? []),
      ].join("\n");

      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You are the Maintenance Intelligence Copilot. Answer using ONLY the provided data. Be concise. End with a Sources line listing 2-3 data points used.",
            },
            { role: "user", content: `Data:\n${context}\n\nQuestion: ${query}` },
          ],
          max_tokens: 600,
          temperature: 0.3,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const answer = data.choices?.[0]?.message?.content ?? "";
        const fallback = answerQuery(query, insights);
        return NextResponse.json({
          answer,
          source: "openai",
          query,
          citations: fallback.citations,
        });
      }
    } catch {
      /* fallback */
    }
  }

  return NextResponse.json(answerQuery(query, insights));
}
