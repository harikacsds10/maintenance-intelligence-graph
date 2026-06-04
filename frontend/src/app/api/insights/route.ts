import { NextResponse } from "next/server";
import { getInsights } from "@/lib/insights-server";

export async function GET() {
  return NextResponse.json(getInsights());
}
