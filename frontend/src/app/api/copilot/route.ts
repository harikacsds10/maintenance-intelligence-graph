import { NextResponse } from "next/server";
import { answerQuery } from "@/lib/copilot";
import { getInsights } from "@/lib/insights-server";

export async function POST(req: Request) {
  const { query } = (await req.json()) as { query?: string };
  if (!query?.trim()) {
    return NextResponse.json({ error: "query required" }, { status: 400 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  const insights = getInsights();

  if (apiKey) {
    try {
      const context = buildContext(insights);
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
                "You are the Maintenance Intelligence Copilot. Answer using ONLY the provided data. Be concise and cite buildings/units/metrics.",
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
        return NextResponse.json({ answer, source: "openai", query });
      }
    } catch {
      /* fall through to rules */
    }
  }

  return NextResponse.json(answerQuery(query, insights));
}

function buildContext(insights: ReturnType<typeof getInsights>): string {
  const kpis = insights.kpis;
  const lines = [
    `Portfolio Health: ${kpis.portfolio_health_score}`,
    `Work Orders: ${kpis.total_work_orders}`,
    `HVAC change: ${kpis.hvac_failure_change_pct}%`,
  ];
  for (const b of insights.building_risks.slice(0, 5)) {
    lines.push(`Building ${b.label} risk=${b.risk_score}`);
  }
  for (const r of insights.recommendations.slice(0, 5)) {
    lines.push(`Rec: ${r.action}`);
  }
  return lines.join("\n");
}
