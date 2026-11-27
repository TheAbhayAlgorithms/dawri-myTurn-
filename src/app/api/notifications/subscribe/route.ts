import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      entryId?: string;
      subscription?: PushSubscriptionJSON;
    };

    if (!body.entryId || !body.subscription) {
      return NextResponse.json(
        { error: "Missing entryId or subscription" },
        { status: 400 }
      );
    }

    if (isSupabaseConfigured()) {
      const supabase = createAdminClient();
      await supabase
        .from("queue_entries")
        .update({ push_subscription: body.subscription })
        .eq("id", body.entryId);
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
