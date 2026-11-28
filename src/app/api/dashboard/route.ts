import { NextResponse } from "next/server";
import { getDashboardState } from "@/lib/store/queue-store";

export async function GET() {
  const data = await getDashboardState();
  return NextResponse.json(data);
}
