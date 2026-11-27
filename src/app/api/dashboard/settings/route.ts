import { NextResponse } from "next/server";
import { updateShopSettings } from "@/lib/store/queue-store";

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    if (!body || !body.slug) {
      return NextResponse.json({ error: "Missing shop slug" }, { status: 400 });
    }

    const result = await updateShopSettings(body);
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
