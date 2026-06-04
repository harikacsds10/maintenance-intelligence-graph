import { NextResponse } from "next/server";
import { getDashboard } from "@/lib/insights-server";

export async function GET() {
  return NextResponse.json(getDashboard());
}
