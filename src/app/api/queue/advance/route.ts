import { NextResponse } from "next/server";
import { advanceQueue } from "@/lib/store/queue-store";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      type?: "done" | "reset";
      entryId?: string;
    };
    if (body.type !== "done" && body.type !== "reset") {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    await advanceQueue({ type: body.type, entryId: body.entryId });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
