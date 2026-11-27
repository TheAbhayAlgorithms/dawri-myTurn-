import { NextResponse } from "next/server";
import { advanceQueue, type BarberAction } from "@/lib/store/queue-store";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as BarberAction;
    if (!body || !body.type || !body.slug) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const result = await advanceQueue(body);
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
