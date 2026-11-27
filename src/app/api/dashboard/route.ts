import { NextResponse } from "next/server";
import { getDashboardState } from "@/lib/store/queue-store";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug") || "abu-khaled-barbers";
  const data = await getDashboardState(slug);

  if (!data) {
    return NextResponse.json({ error: "Shop not found" }, { status: 404 });
  }

  return NextResponse.json(data);
}
