import { NextResponse } from "next/server";
import {
  getQueueEntryStatus,
  updateCustomerEntryAction,
} from "@/lib/store/queue-store";

export async function GET(
  _req: Request,
  context: { params: Promise<{ entryId: string }> }
) {
  const { entryId } = await context.params;
  const data = await getQueueEntryStatus(entryId);

  if (!data) {
    return NextResponse.json({ error: "Queue entry not found" }, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ entryId: string }> }
) {
  const { entryId } = await context.params;
  try {
    const body = (await req.json()) as { action?: "leave" | "rejoin" };
    if (body.action !== "leave" && body.action !== "rejoin") {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const result = await updateCustomerEntryAction(entryId, body.action);
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}
