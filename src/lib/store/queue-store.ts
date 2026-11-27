import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createAdminClient } from "@/lib/supabase/admin";
import type {
  PublicQueueEntry,
  QueueEntry,
  QueueStatus,
  Service,
  Shop,
} from "@/types/database";

interface DemoDb {
  shops: Shop[];
  services: Service[];
  queue_entries: QueueEntry[];
  waitlist: { id: string; email: string; shop_name: string | null; created_at: string }[];
}

const DEMO_DB_PATH = path.join(os.tmpdir(), "ehleqli-demo-db.json");

function todayDateStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function createInitialDemoDb(): DemoDb {
  const shopId = "11111111-1111-4111-8111-111111111111";
  const cutId = "22222222-2222-4222-8222-222222222201";
  const beardId = "22222222-2222-4222-8222-222222222202";
  const fullId = "22222222-2222-4222-8222-222222222203";
  const now = Date.now();
  const today = todayDateStr();

  return {
    shops: [
      {
        id: shopId,
        owner_id: null,
        name: "Abu Khaled Barbers",
        name_ar: "صالون أبو خالد",
        slug: "abu-khaled-barbers",
        address: "Al Olaya St, Riyadh",
        lat: 24.7136,
        lng: 46.6753,
        hours: {
          mon: { open: "09:00", close: "22:00" },
          tue: { open: "09:00", close: "22:00" },
          wed: { open: "09:00", close: "22:00" },
          thu: { open: "09:00", close: "23:00" },
          fri: { open: "13:30", close: "23:30" },
          sat: { open: "09:00", close: "23:00" },
          sun: { open: "10:00", close: "21:00" },
        },
        avg_cut_minutes: 12,
        chairs: 1,
        no_show_window_minutes: 5,
        is_open: true,
        created_at: new Date(now - 86400_000).toISOString(),
      },
    ],
    services: [
      {
        id: cutId,
        shop_id: shopId,
        name: "Cut",
        name_ar: "حلاقة شعر",
        price: 10,
        duration_minutes: 12,
        sort_order: 1,
      },
      {
        id: beardId,
        shop_id: shopId,
        name: "Beard",
        name_ar: "تحديد لحية",
        price: 5,
        duration_minutes: 8,
        sort_order: 2,
      },
      {
        id: fullId,
        shop_id: shopId,
        name: "Full",
        name_ar: "حلاقة كاملة",
        price: 14,
        duration_minutes: 20,
        sort_order: 3,
      },
    ],
    queue_entries: [
      {
        id: "33333333-3333-4333-8333-333333333311",
        shop_id: shopId,
        queue_date: today,
        number: 11,
        customer_name: "Tariq",
        phone: "+966500000011",
        service_id: cutId,
        status: "in_service",
        joined_at: new Date(now - 22 * 60_000).toISOString(),
        called_at: new Date(now - 8 * 60_000).toISOString(),
        started_at: new Date(now - 6 * 60_000).toISOString(),
        finished_at: null,
        eta_minutes: 0,
      },
      {
        id: "33333333-3333-4333-8333-333333333312",
        shop_id: shopId,
        queue_date: today,
        number: 12,
        customer_name: "Omar",
        phone: "+966500000012",
        service_id: cutId,
        status: "waiting",
        joined_at: new Date(now - 15 * 60_000).toISOString(),
        called_at: null,
        started_at: null,
        finished_at: null,
        eta_minutes: 0,
      },
      {
        id: "33333333-3333-4333-8333-333333333313",
        shop_id: shopId,
        queue_date: today,
        number: 13,
        customer_name: "Zaid",
        phone: "+966500000013",
        service_id: cutId,
        status: "waiting",
        joined_at: new Date(now - 10 * 60_000).toISOString(),
        called_at: null,
        started_at: null,
        finished_at: null,
        eta_minutes: 12,
      },
    ],
    waitlist: [],
  };
}

function readDemoDb(): DemoDb {
  try {
    if (fs.existsSync(DEMO_DB_PATH)) {
      const raw = fs.readFileSync(DEMO_DB_PATH, "utf-8");
      const parsed = JSON.parse(raw) as DemoDb;
      if (parsed && Array.isArray(parsed.shops) && parsed.shops.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fall through to re-create
  }
  const fresh = createInitialDemoDb();
  writeDemoDb(fresh);
  return fresh;
}

function writeDemoDb(db: DemoDb): void {
  fs.writeFileSync(DEMO_DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

export function sanitizeEntry(entry: QueueEntry): PublicQueueEntry {
  return {
    id: entry.id,
    shop_id: entry.shop_id,
    queue_date: entry.queue_date,
    number: entry.number,
    customer_name: entry.customer_name,
    service_id: entry.service_id,
    status: entry.status,
    joined_at: entry.joined_at,
    called_at: entry.called_at,
    started_at: entry.started_at,
    finished_at: entry.finished_at,
    eta_minutes: entry.eta_minutes,
  };
}

export function computeEtaMinutes(
  peopleAhead: number,
  avgCutMinutes: number,
  chairs: number
): number {
  if (peopleAhead <= 0) return 0;
  return Math.ceil((peopleAhead * Math.max(1, avgCutMinutes)) / Math.max(1, chairs));
}

export function recomputeQueueEtas(
  entries: QueueEntry[],
  avgCutMinutes: number,
  chairs: number
): QueueEntry[] {
  const waiting = entries
    .filter((e) => e.status === "waiting")
    .sort((a, b) => a.number - b.number);

  const etaById = new Map<string, number>();
  waiting.forEach((entry, idx) => {
    etaById.set(entry.id, computeEtaMinutes(idx, avgCutMinutes, chairs));
  });

  return entries.map((e) => {
    if (e.status === "waiting") {
      return { ...e, eta_minutes: etaById.get(e.id) ?? 0 };
    }
    if (e.status === "called" || e.status === "in_service") {
      return { ...e, eta_minutes: 0 };
    }
    return e;
  });
}

export async function getShopBySlug(slug: string): Promise<{
  shop: Shop;
  services: Service[];
  waitingCount: number;
  nowServingNumber: number | null;
} | null> {
  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const shop = db.shops.find((s) => s.slug === slug);
    if (!shop) return null;
    const services = db.services
      .filter((sv) => sv.shop_id === shop.id)
      .sort((a, b) => a.sort_order - b.sort_order);
    const today = todayDateStr();
    const todayEntries = db.queue_entries.filter(
      (e) => e.shop_id === shop.id && e.queue_date === today
    );
    const waitingCount = todayEntries.filter((e) => e.status === "waiting").length;
    const current = todayEntries.find(
      (e) => e.status === "in_service" || e.status === "called"
    );
    return {
      shop,
      services,
      waitingCount,
      nowServingNumber: current?.number ?? null,
    };
  }

  const supabase = createAdminClient();
  const { data: shop } = await supabase
    .from("shops")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!shop) return null;

  const { data: services } = await supabase
    .from("services")
    .select("*")
    .eq("shop_id", shop.id)
    .order("sort_order", { ascending: true });

  const today = todayDateStr();
  const { data: entries } = await supabase
    .from("public_queue_entries")
    .select("*")
    .eq("shop_id", shop.id)
    .eq("queue_date", today);

  const list = (entries ?? []) as PublicQueueEntry[];
  const waitingCount = list.filter((e) => e.status === "waiting").length;
  const current = list.find(
    (e) => e.status === "in_service" || e.status === "called"
  );

  return {
    shop: shop as Shop,
    services: (services ?? []) as Service[],
    waitingCount,
    nowServingNumber: current?.number ?? null,
  };
}

export async function joinQueue(input: {
  slug: string;
  customerName: string;
  phone: string;
  serviceId: string;
}): Promise<{ entry: PublicQueueEntry; shop: Shop } | { error: string; status: number }> {
  const cleanName = input.customerName.trim();
  const cleanPhone = input.phone.trim();

  if (!cleanName || cleanName.length < 2) {
    return { error: "Please enter your name (at least 2 characters).", status: 400 };
  }
  if (!cleanPhone || cleanPhone.length < 6) {
    return { error: "Please enter a valid phone number.", status: 400 };
  }

  const today = todayDateStr();

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const shop = db.shops.find((s) => s.slug === input.slug);
    if (!shop) return { error: "Shop not found.", status: 404 };
    if (!shop.is_open) return { error: "This shop's queue is currently closed.", status: 409 };

    const service = db.services.find(
      (sv) => sv.id === input.serviceId && sv.shop_id === shop.id
    );
    if (!service) return { error: "Selected service not found.", status: 400 };

    const duplicate = db.queue_entries.find(
      (e) =>
        e.shop_id === shop.id &&
        e.queue_date === today &&
        e.phone === cleanPhone &&
        ["waiting", "called", "in_service"].includes(e.status)
    );
    if (duplicate) {
      return {
        error: `You are already in this queue (#${duplicate.number}).`,
        status: 409,
      };
    }

    const todayEntries = db.queue_entries.filter(
      (e) => e.shop_id === shop.id && e.queue_date === today
    );
    const maxNum = todayEntries.reduce((max, e) => Math.max(max, e.number), 0);
    const nextNum = maxNum + 1;

    const waitingAhead = todayEntries.filter((e) => e.status === "waiting").length;
    const eta = computeEtaMinutes(waitingAhead, shop.avg_cut_minutes, shop.chairs);

    const newEntry: QueueEntry = {
      id: crypto.randomUUID(),
      shop_id: shop.id,
      queue_date: today,
      number: nextNum,
      customer_name: cleanName,
      phone: cleanPhone,
      service_id: service.id,
      status: "waiting",
      joined_at: new Date().toISOString(),
      called_at: null,
      started_at: null,
      finished_at: null,
      eta_minutes: eta,
    };

    db.queue_entries.push(newEntry);
    writeDemoDb(db);
    return { entry: sanitizeEntry(newEntry), shop };
  }

  const supabase = createAdminClient();
  const { data: shop } = await supabase
    .from("shops")
    .select("*")
    .eq("slug", input.slug)
    .single();

  if (!shop) return { error: "Shop not found.", status: 404 };
  if (!shop.is_open) {
    return { error: "This shop's queue is currently closed.", status: 409 };
  }

  const { data: existing } = await supabase
    .from("queue_entries")
    .select("id, number")
    .eq("shop_id", shop.id)
    .eq("queue_date", today)
    .eq("phone", cleanPhone)
    .in("status", ["waiting", "called", "in_service"])
    .maybeSingle();

  if (existing) {
    return {
      error: `You are already in this queue (#${existing.number}).`,
      status: 409,
    };
  }

  const { data: todayRows } = await supabase
    .from("queue_entries")
    .select("number, status")
    .eq("shop_id", shop.id)
    .eq("queue_date", today);

  const rows = todayRows ?? [];
  const maxNum = rows.reduce((m, r) => Math.max(m, r.number), 0);
  const waitingAhead = rows.filter((r) => r.status === "waiting").length;
  const eta = computeEtaMinutes(waitingAhead, shop.avg_cut_minutes, shop.chairs);

  const { data: inserted, error: insErr } = await supabase
    .from("queue_entries")
    .insert({
      shop_id: shop.id,
      queue_date: today,
      number: maxNum + 1,
      customer_name: cleanName,
      phone: cleanPhone,
      service_id: input.serviceId,
      status: "waiting",
      eta_minutes: eta,
    })
    .select("*")
    .single();

  if (insErr || !inserted) {
    return { error: insErr?.message ?? "Failed to join queue.", status: 500 };
  }

  return { entry: sanitizeEntry(inserted as QueueEntry), shop: shop as Shop };
}

export async function getQueueEntryStatus(entryId: string): Promise<{
  entry: PublicQueueEntry;
  shop: Shop;
  service: Service | null;
  aheadCount: number;
  nowServingNumber: number | null;
} | null> {
  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const entry = db.queue_entries.find((e) => e.id === entryId);
    if (!entry) return null;
    const shop = db.shops.find((s) => s.id === entry.shop_id);
    if (!shop) return null;
    const service = db.services.find((sv) => sv.id === entry.service_id) ?? null;

    const sameDay = db.queue_entries.filter(
      (e) => e.shop_id === shop.id && e.queue_date === entry.queue_date
    );

    const aheadCount =
      entry.status === "waiting"
        ? sameDay.filter(
            (e) =>
              (e.status === "waiting" && e.number < entry.number) ||
              e.status === "in_service" ||
              e.status === "called"
          ).length
        : 0;

    // Keep ETA synced with aheadCount (example: 2 ahead * 12 min = 24 min)
    const computedEta =
      entry.status === "waiting"
        ? computeEtaMinutes(aheadCount, shop.avg_cut_minutes, shop.chairs)
        : 0;

    const current = sameDay.find(
      (e) => e.status === "in_service" || e.status === "called"
    );

    return {
      entry: { ...sanitizeEntry(entry), eta_minutes: computedEta },
      shop,
      service,
      aheadCount,
      nowServingNumber: current?.number ?? null,
    };
  }

  const supabase = createAdminClient();
  const { data: entry } = await supabase
    .from("public_queue_entries")
    .select("*")
    .eq("id", entryId)
    .single();

  if (!entry) return null;

  const { data: shop } = await supabase
    .from("shops")
    .select("*")
    .eq("id", entry.shop_id)
    .single();
  if (!shop) return null;

  const { data: service } = await supabase
    .from("services")
    .select("*")
    .eq("id", entry.service_id)
    .maybeSingle();

  const { data: sameDay } = await supabase
    .from("public_queue_entries")
    .select("*")
    .eq("shop_id", shop.id)
    .eq("queue_date", entry.queue_date);

  const list = (sameDay ?? []) as PublicQueueEntry[];
  const aheadCount =
    entry.status === "waiting"
      ? list.filter(
          (e) =>
            (e.status === "waiting" && e.number < entry.number) ||
            e.status === "in_service" ||
            e.status === "called"
        ).length
      : 0;

  const computedEta =
    entry.status === "waiting"
      ? computeEtaMinutes(aheadCount, shop.avg_cut_minutes, shop.chairs)
      : 0;

  const current = list.find(
    (e) => e.status === "in_service" || e.status === "called"
  );

  return {
    entry: { ...(entry as PublicQueueEntry), eta_minutes: computedEta },
    shop: shop as Shop,
    service: (service as Service | null) ?? null,
    aheadCount,
    nowServingNumber: current?.number ?? null,
  };
}

export async function updateCustomerEntryAction(
  entryId: string,
  action: "leave" | "rejoin"
): Promise<{ entry: PublicQueueEntry } | { error: string; status: number }> {
  const nextStatus: QueueStatus = action === "leave" ? "cancelled" : "waiting";

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const idx = db.queue_entries.findIndex((e) => e.id === entryId);
    if (idx === -1) return { error: "Queue entry not found.", status: 404 };

    const target = db.queue_entries[idx];
    const shop = db.shops.find((s) => s.id === target.shop_id);
    if (!shop) return { error: "Shop not found.", status: 404 };

    if (action === "rejoin") {
      const todayEntries = db.queue_entries.filter(
        (e) => e.shop_id === shop.id && e.queue_date === target.queue_date
      );
      const maxNum = todayEntries.reduce((m, e) => Math.max(m, e.number), 0);
      db.queue_entries[idx] = {
        ...target,
        status: "waiting",
        number: maxNum + 1,
        joined_at: new Date().toISOString(),
        called_at: null,
        started_at: null,
        finished_at: null,
      };
    } else {
      db.queue_entries[idx] = { ...target, status: nextStatus };
    }

    writeDemoDb(db);
    return { entry: sanitizeEntry(db.queue_entries[idx]) };
  }

  const supabase = createAdminClient();
  const { data: target } = await supabase
    .from("queue_entries")
    .select("*")
    .eq("id", entryId)
    .single();

  if (!target) return { error: "Queue entry not found.", status: 404 };

  if (action === "rejoin") {
    const { data: todayRows } = await supabase
      .from("queue_entries")
      .select("number")
      .eq("shop_id", target.shop_id)
      .eq("queue_date", target.queue_date);
    const maxNum = (todayRows ?? []).reduce((m, r) => Math.max(m, r.number), 0);

    const { data: updated, error } = await supabase
      .from("queue_entries")
      .update({
        status: "waiting",
        number: maxNum + 1,
        joined_at: new Date().toISOString(),
        called_at: null,
        started_at: null,
        finished_at: null,
      })
      .eq("id", entryId)
      .select("*")
      .single();

    if (error || !updated) {
      return { error: error?.message ?? "Failed to re-join.", status: 500 };
    }
    return { entry: sanitizeEntry(updated as QueueEntry) };
  }

  const { data: updated, error } = await supabase
    .from("queue_entries")
    .update({ status: "cancelled" })
    .eq("id", entryId)
    .select("*")
    .single();

  if (error || !updated) {
    return { error: error?.message ?? "Failed to leave queue.", status: 500 };
  }
  return { entry: sanitizeEntry(updated as QueueEntry) };
}
