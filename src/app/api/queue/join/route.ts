import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { joinQueue } from "@/lib/store/queue-store";

export async function POST(req: Request) {
  const forwarded = req.headers.get("x-forwarded-for") ?? "local";
  const ip = forwarded.split(",")[0]?.trim() || "local";

  const rl = checkRateLimit(`join:${ip}`, 12, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many join requests. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as {
      slug?: string;
      customerName?: string;
      phone?: string;
      serviceId?: string;
    };

    if (!body.slug || !body.customerName || !body.phone || !body.serviceId) {
      return NextResponse.json(
        { error: "Missing required fields." },
        { status: 400 }
      );
    }

    const result = await joinQueue({
      slug: body.slug,
      customerName: body.customerName,
      phone: body.phone,
      serviceId: body.serviceId,
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
}
