import { NextResponse } from "next/server";
import { getGraph } from "@/lib/insights-server";

export async function GET() {
  return NextResponse.json(getGraph());
}
