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

function daysAgoDateStr(days: number): string {
  return new Date(Date.now() - days * 86400_000).toISOString().slice(0, 10);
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
      // Sample history for yesterday & 2 days ago
      {
        id: "33333333-3333-4333-8333-333333333201",
        shop_id: shopId,
        queue_date: daysAgoDateStr(1),
        number: 1,
        customer_name: "Faisal",
        phone: "+966500000201",
        service_id: fullId,
        status: "done",
        joined_at: new Date(now - 86400_000 - 3600_000).toISOString(),
        called_at: new Date(now - 86400_000 - 3000_000).toISOString(),
        started_at: new Date(now - 86400_000 - 2900_000).toISOString(),
        finished_at: new Date(now - 86400_000 - 1800_000).toISOString(),
        eta_minutes: 0,
      },
      {
        id: "33333333-3333-4333-8333-333333333202",
        shop_id: shopId,
        queue_date: daysAgoDateStr(1),
        number: 2,
        customer_name: "Nasser",
        phone: "+966500000202",
        service_id: cutId,
        status: "done",
        joined_at: new Date(now - 86400_000 - 1800_000).toISOString(),
        called_at: new Date(now - 86400_000 - 1500_000).toISOString(),
        started_at: new Date(now - 86400_000 - 1400_000).toISOString(),
        finished_at: new Date(now - 86400_000 - 700_000).toISOString(),
        eta_minutes: 0,
      },
      {
        id: "33333333-3333-4333-8333-333333333203",
        shop_id: shopId,
        queue_date: daysAgoDateStr(1),
        number: 3,
        customer_name: "Rami",
        phone: "+966500000203",
        service_id: beardId,
        status: "done",
        joined_at: new Date(now - 86400_000 - 700_000).toISOString(),
        called_at: new Date(now - 86400_000 - 600_000).toISOString(),
        started_at: new Date(now - 86400_000 - 500_000).toISOString(),
        finished_at: new Date(now - 86400_000 - 100_000).toISOString(),
        eta_minutes: 0,
      },
      {
        id: "33333333-3333-4333-8333-333333333301",
        shop_id: shopId,
        queue_date: daysAgoDateStr(2),
        number: 1,
        customer_name: "Hassan",
        phone: "+966500000301",
        service_id: cutId,
        status: "done",
        joined_at: new Date(now - 2 * 86400_000 - 2400_000).toISOString(),
        called_at: new Date(now - 2 * 86400_000 - 2000_000).toISOString(),
        started_at: new Date(now - 2 * 86400_000 - 1900_000).toISOString(),
        finished_at: new Date(now - 2 * 86400_000 - 1100_000).toISOString(),
        eta_minutes: 0,
      },
      {
        id: "33333333-3333-4333-8333-333333333302",
        shop_id: shopId,
        queue_date: daysAgoDateStr(2),
        number: 2,
        customer_name: "Yousef",
        phone: "+966500000302",
        service_id: fullId,
        status: "done",
        joined_at: new Date(now - 2 * 86400_000 - 1100_000).toISOString(),
        called_at: new Date(now - 2 * 86400_000 - 900_000).toISOString(),
        started_at: new Date(now - 2 * 86400_000 - 800_000).toISOString(),
        finished_at: new Date(now - 2 * 86400_000 - 100_000).toISOString(),
        eta_minutes: 0,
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
            (e) => e.status === "waiting" && e.number < entry.number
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
          (e) => e.status === "waiting" && e.number < entry.number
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

export interface CategoryStat {
  serviceId: string;
  name: string;
  nameAr: string | null;
  price: number;
  count: number;
  earned: number;
  total: number;
}

export interface DashboardStats {
  servedToday: number;
  usersToday: number;
  waitingCount: number;
  avgWaitMinutes: number;
  busiestHour: string;
  todayEarned: number;
  todayExpected: number;
  categoryBreakdown: CategoryStat[];
}

export interface DailyHistorySummary {
  date: string;
  totalCustomers: number;
  servedCount: number;
  totalAmount: number;
  categories: { name: string; count: number; amount: number }[];
}

function buildTodayStats(
  list: PublicQueueEntry[],
  services: Service[],
  fallbackAvgCut: number
): DashboardStats {
  const validToday = list.filter(
    (e) => e.status !== "cancelled" && e.status !== "no_show"
  );
  const doneEntries = validToday.filter((e) => e.status === "done");

  const waitDurations = doneEntries
    .filter((e) => e.started_at && e.joined_at)
    .map(
      (e) =>
        (new Date(e.started_at!).getTime() - new Date(e.joined_at).getTime()) /
        60_000
    )
    .filter((m) => m >= 0);

  const avgWaitMinutes =
    waitDurations.length > 0
      ? Math.round(
          waitDurations.reduce((a, b) => a + b, 0) / waitDurations.length
        )
      : fallbackAvgCut;

  const hourBuckets = new Map<number, number>();
  for (const e of validToday) {
    const h = new Date(e.joined_at).getHours();
    hourBuckets.set(h, (hourBuckets.get(h) ?? 0) + 1);
  }
  let busiestHourNum = new Date().getHours();
  let maxHits = 0;
  for (const [h, count] of hourBuckets.entries()) {
    if (count > maxHits) {
      maxHits = count;
      busiestHourNum = h;
    }
  }
  const busiestHour = `${String(busiestHourNum).padStart(2, "0")}:00`;

  const servicePriceMap = new Map(services.map((s) => [s.id, Number(s.price)]));
  const todayEarned = doneEntries.reduce(
    (sum, e) => sum + (servicePriceMap.get(e.service_id) ?? 0),
    0
  );
  const todayExpected = validToday.reduce(
    (sum, e) => sum + (servicePriceMap.get(e.service_id) ?? 0),
    0
  );

  const categoryBreakdown: CategoryStat[] = services.map((svc) => {
    const svcEntries = validToday.filter((e) => e.service_id === svc.id);
    const svcDone = svcEntries.filter((e) => e.status === "done");
    const price = Number(svc.price);
    return {
      serviceId: svc.id,
      name: svc.name,
      nameAr: svc.name_ar,
      price,
      count: svcEntries.length,
      earned: svcDone.length * price,
      total: svcEntries.length * price,
    };
  });

  return {
    servedToday: doneEntries.length,
    usersToday: validToday.length,
    waitingCount: validToday.filter((e) => e.status === "waiting").length,
    avgWaitMinutes,
    busiestHour,
    todayEarned,
    todayExpected,
    categoryBreakdown,
  };
}

export async function getDashboardState(slug = "abu-khaled-barbers"): Promise<{
  shop: Shop;
  services: Service[];
  entries: PublicQueueEntry[];
  stats: DashboardStats;
} | null> {
  const today = todayDateStr();

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const shop = db.shops.find((s) => s.slug === slug) ?? db.shops[0];
    if (!shop) return null;

    const services = db.services
      .filter((sv) => sv.shop_id === shop.id)
      .sort((a, b) => a.sort_order - b.sort_order);

    const todayEntries = db.queue_entries
      .filter((e) => e.shop_id === shop.id && e.queue_date === today)
      .sort((a, b) => a.number - b.number);

    const recomputed = recomputeQueueEtas(
      todayEntries,
      shop.avg_cut_minutes,
      shop.chairs
    );
    const sanitized = recomputed.map(sanitizeEntry);

    return {
      shop,
      services,
      entries: sanitized,
      stats: buildTodayStats(sanitized, services, shop.avg_cut_minutes),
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

  const { data: rows } = await supabase
    .from("public_queue_entries")
    .select("*")
    .eq("shop_id", shop.id)
    .eq("queue_date", today)
    .order("number", { ascending: true });

  const list = (rows ?? []) as PublicQueueEntry[];
  const svcList = (services ?? []) as Service[];

  return {
    shop: shop as Shop,
    services: svcList,
    entries: list,
    stats: buildTodayStats(list, svcList, shop.avg_cut_minutes),
  };
}

export async function getHistoryState(slug = "abu-khaled-barbers"): Promise<{
  shop: Shop;
  days: DailyHistorySummary[];
} | null> {
  let shop: Shop | undefined;
  let services: Service[] = [];
  let entries: PublicQueueEntry[] = [];

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    shop = db.shops.find((s) => s.slug === slug) ?? db.shops[0];
    if (!shop) return null;
    services = db.services
      .filter((sv) => sv.shop_id === shop!.id)
      .sort((a, b) => a.sort_order - b.sort_order);
    entries = db.queue_entries
      .filter((e) => e.shop_id === shop!.id)
      .map(sanitizeEntry);
  } else {
    const supabase = createAdminClient();
    const { data: s } = await supabase
      .from("shops")
      .select("*")
      .eq("slug", slug)
      .single();
    if (!s) return null;
    shop = s as Shop;

    const { data: svcs } = await supabase
      .from("services")
      .select("*")
      .eq("shop_id", shop.id)
      .order("sort_order", { ascending: true });
    services = (svcs ?? []) as Service[];

    const { data: rows } = await supabase
      .from("public_queue_entries")
      .select("*")
      .eq("shop_id", shop.id)
      .order("queue_date", { ascending: false });
    entries = (rows ?? []) as PublicQueueEntry[];
  }

  const serviceMap = new Map(services.map((s) => [s.id, s]));
  const byDate = new Map<string, PublicQueueEntry[]>();

  for (const e of entries) {
    if (e.status === "cancelled" || e.status === "no_show") continue;
    const arr = byDate.get(e.queue_date) ?? [];
    arr.push(e);
    byDate.set(e.queue_date, arr);
  }

  const days: DailyHistorySummary[] = Array.from(byDate.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([date, dayEntries]) => {
      const doneEntries = dayEntries.filter((e) => e.status === "done");
      const totalAmount = doneEntries.reduce((sum, e) => {
        const svc = serviceMap.get(e.service_id);
        return sum + (svc ? Number(svc.price) : 0);
      }, 0);

      const categories = services.map((svc) => {
        const count = dayEntries.filter((e) => e.service_id === svc.id).length;
        const doneCount = doneEntries.filter((e) => e.service_id === svc.id).length;
        return {
          name: svc.name,
          count,
          amount: doneCount * Number(svc.price),
        };
      });

      return {
        date,
        totalCustomers: dayEntries.length,
        servedCount: doneEntries.length,
        totalAmount,
        categories,
      };
    });

  return { shop, days };
}

export type BarberAction =
  | { type: "toggle_open"; slug: string }
  | { type: "call_next"; slug: string }
  | { type: "start_cut"; slug: string; entryId: string }
  | { type: "done"; slug: string; entryId: string }
  | { type: "no_show"; slug: string; entryId: string }
  | {
      type: "walk_in";
      slug: string;
      customerName: string;
      serviceId: string;
      phone?: string;
    };

export async function advanceQueue(
  action: BarberAction
): Promise<{ ok: true } | { error: string; status: number }> {
  const today = todayDateStr();
  const nowIso = new Date().toISOString();

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const shopIdx = db.shops.findIndex((s) => s.slug === action.slug);
    if (shopIdx === -1) return { error: "Shop not found", status: 404 };
    const shop = db.shops[shopIdx];

    if (action.type === "toggle_open") {
      db.shops[shopIdx] = { ...shop, is_open: !shop.is_open };
      writeDemoDb(db);
      return { ok: true };
    }

    if (action.type === "walk_in") {
      const todayEntries = db.queue_entries.filter(
        (e) => e.shop_id === shop.id && e.queue_date === today
      );
      const maxNum = todayEntries.reduce((m, e) => Math.max(m, e.number), 0);
      const waitingAhead = todayEntries.filter(
        (e) => e.status === "waiting"
      ).length;
      db.queue_entries.push({
        id: crypto.randomUUID(),
        shop_id: shop.id,
        queue_date: today,
        number: maxNum + 1,
        customer_name: action.customerName.trim() || "Walk-in",
        phone: action.phone?.trim() || `walkin-${Date.now()}`,
        service_id: action.serviceId,
        status: "waiting",
        joined_at: nowIso,
        called_at: null,
        started_at: null,
        finished_at: null,
        eta_minutes: computeEtaMinutes(
          waitingAhead,
          shop.avg_cut_minutes,
          shop.chairs
        ),
      });
      writeDemoDb(db);
      return { ok: true };
    }

    if (action.type === "call_next") {
      const nextWaiting = db.queue_entries
        .filter(
          (e) =>
            e.shop_id === shop.id &&
            e.queue_date === today &&
            e.status === "waiting"
        )
        .sort((a, b) => a.number - b.number)[0];

      if (!nextWaiting) {
        return { error: "No waiting customers.", status: 400 };
      }

      const idx = db.queue_entries.findIndex((e) => e.id === nextWaiting.id);
      db.queue_entries[idx] = {
        ...nextWaiting,
        status: "called",
        called_at: nowIso,
        eta_minutes: 0,
      };
      writeDemoDb(db);
      return { ok: true };
    }

    const idx = db.queue_entries.findIndex((e) => e.id === action.entryId);
    if (idx === -1) return { error: "Entry not found", status: 404 };
    const entry = db.queue_entries[idx];

    if (action.type === "start_cut") {
      db.queue_entries[idx] = {
        ...entry,
        status: "in_service",
        started_at: nowIso,
        called_at: entry.called_at ?? nowIso,
        eta_minutes: 0,
      };
      writeDemoDb(db);
      return { ok: true };
    }

    if (action.type === "done") {
      db.queue_entries[idx] = {
        ...entry,
        status: "done",
        finished_at: nowIso,
        eta_minutes: 0,
      };

      // Auto-call the next waiting customer so live ahead count updates immediately
      const nextWaiting = db.queue_entries
        .filter(
          (e) =>
            e.shop_id === shop.id &&
            e.queue_date === today &&
            e.status === "waiting"
        )
        .sort((a, b) => a.number - b.number)[0];

      if (nextWaiting) {
        const nextIdx = db.queue_entries.findIndex((e) => e.id === nextWaiting.id);
        db.queue_entries[nextIdx] = {
          ...nextWaiting,
          status: "called",
          called_at: nowIso,
          eta_minutes: 0,
        };
      }

      // Self-adjust rolling average cut time from recent completed cuts
      const recentDurations = db.queue_entries
        .filter(
          (e) =>
            e.shop_id === shop.id &&
            e.status === "done" &&
            e.started_at &&
            e.finished_at
        )
        .slice(-5)
        .map((e) =>
          Math.round(
            (new Date(e.finished_at!).getTime() -
              new Date(e.started_at!).getTime()) /
              60_000
          )
        )
        .filter((m) => m >= 3 && m <= 60);

      if (recentDurations.length >= 2) {
        const rolling = Math.round(
          recentDurations.reduce((a, b) => a + b, 0) / recentDurations.length
        );
        db.shops[shopIdx] = { ...db.shops[shopIdx], avg_cut_minutes: rolling };
      }

      writeDemoDb(db);
      return { ok: true };
    }

    if (action.type === "no_show") {
      db.queue_entries[idx] = {
        ...entry,
        status: "no_show",
        finished_at: nowIso,
      };
      const nextWaiting = db.queue_entries
        .filter(
          (e) =>
            e.shop_id === shop.id &&
            e.queue_date === today &&
            e.status === "waiting"
        )
        .sort((a, b) => a.number - b.number)[0];

      if (nextWaiting) {
        const nextIdx = db.queue_entries.findIndex((e) => e.id === nextWaiting.id);
        db.queue_entries[nextIdx] = {
          ...nextWaiting,
          status: "called",
          called_at: nowIso,
          eta_minutes: 0,
        };
      }
      writeDemoDb(db);
      return { ok: true };
    }

    return { error: "Unsupported action", status: 400 };
  }

  // Supabase mode
  const supabase = createAdminClient();
  const { data: shop } = await supabase
    .from("shops")
    .select("*")
    .eq("slug", action.slug)
    .single();
  if (!shop) return { error: "Shop not found", status: 404 };

  if (action.type === "toggle_open") {
    await supabase
      .from("shops")
      .update({ is_open: !shop.is_open })
      .eq("id", shop.id);
    return { ok: true };
  }

  if (action.type === "walk_in") {
    const { data: rows } = await supabase
      .from("queue_entries")
      .select("number, status")
      .eq("shop_id", shop.id)
      .eq("queue_date", today);
    const maxNum = (rows ?? []).reduce((m, r) => Math.max(m, r.number), 0);
    const waitingAhead = (rows ?? []).filter((r) => r.status === "waiting").length;

    await supabase.from("queue_entries").insert({
      shop_id: shop.id,
      queue_date: today,
      number: maxNum + 1,
      customer_name: action.customerName.trim() || "Walk-in",
      phone: action.phone?.trim() || `walkin-${Date.now()}`,
      service_id: action.serviceId,
      status: "waiting",
      eta_minutes: computeEtaMinutes(
        waitingAhead,
        shop.avg_cut_minutes,
        shop.chairs
      ),
    });
    return { ok: true };
  }

  if (action.type === "call_next") {
    const { data: nextWaiting } = await supabase
      .from("queue_entries")
      .select("*")
      .eq("shop_id", shop.id)
      .eq("queue_date", today)
      .eq("status", "waiting")
      .order("number", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (!nextWaiting) return { error: "No waiting customers.", status: 400 };
    await supabase
      .from("queue_entries")
      .update({ status: "called", called_at: nowIso, eta_minutes: 0 })
      .eq("id", nextWaiting.id);
    return { ok: true };
  }

  if (action.type === "start_cut") {
    await supabase
      .from("queue_entries")
      .update({ status: "in_service", started_at: nowIso, eta_minutes: 0 })
      .eq("id", action.entryId);
    return { ok: true };
  }

  if (action.type === "done" || action.type === "no_show") {
    await supabase
      .from("queue_entries")
      .update({
        status: action.type === "done" ? "done" : "no_show",
        finished_at: nowIso,
        eta_minutes: 0,
      })
      .eq("id", action.entryId);

    const { data: nextWaiting } = await supabase
      .from("queue_entries")
      .select("id")
      .eq("shop_id", shop.id)
      .eq("queue_date", today)
      .eq("status", "waiting")
      .order("number", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (nextWaiting) {
      await supabase
        .from("queue_entries")
        .update({ status: "called", called_at: nowIso, eta_minutes: 0 })
        .eq("id", nextWaiting.id);
    }
    return { ok: true };
  }

  return { error: "Unsupported action", status: 400 };
}

export async function updateShopSettings(input: {
  slug: string;
  name?: string;
  name_ar?: string;
  address?: string;
  avg_cut_minutes?: number;
  chairs?: number;
  no_show_window_minutes?: number;
  services?: Array<{ id: string; name: string; price: number; duration_minutes: number }>;
}): Promise<{ ok: true } | { error: string; status: number }> {
  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const idx = db.shops.findIndex((s) => s.slug === input.slug);
    if (idx === -1) return { error: "Shop not found", status: 404 };

    const current = db.shops[idx];
    db.shops[idx] = {
      ...current,
      name: input.name?.trim() || current.name,
      name_ar: input.name_ar?.trim() ?? current.name_ar,
      address: input.address?.trim() ?? current.address,
      avg_cut_minutes: Math.max(1, Number(input.avg_cut_minutes ?? current.avg_cut_minutes)),
      chairs: Math.max(1, Number(input.chairs ?? current.chairs)),
      no_show_window_minutes: Math.max(
        1,
        Number(input.no_show_window_minutes ?? current.no_show_window_minutes)
      ),
    };

    if (Array.isArray(input.services)) {
      for (const svc of input.services) {
        const sIdx = db.services.findIndex((s) => s.id === svc.id);
        if (sIdx !== -1) {
          db.services[sIdx] = {
            ...db.services[sIdx],
            name: svc.name.trim() || db.services[sIdx].name,
            price: Math.max(0, Number(svc.price)),
            duration_minutes: Math.max(1, Number(svc.duration_minutes)),
          };
        }
      }
    }

    writeDemoDb(db);
    return { ok: true };
  }

  const supabase = createAdminClient();
  const { data: shop } = await supabase
    .from("shops")
    .select("*")
    .eq("slug", input.slug)
    .single();
  if (!shop) return { error: "Shop not found", status: 404 };

  await supabase
    .from("shops")
    .update({
      name: input.name?.trim() || shop.name,
      name_ar: input.name_ar?.trim() ?? shop.name_ar,
      address: input.address?.trim() ?? shop.address,
      avg_cut_minutes: Math.max(1, Number(input.avg_cut_minutes ?? shop.avg_cut_minutes)),
      chairs: Math.max(1, Number(input.chairs ?? shop.chairs)),
      no_show_window_minutes: Math.max(
        1,
        Number(input.no_show_window_minutes ?? shop.no_show_window_minutes)
      ),
    })
    .eq("id", shop.id);

  if (Array.isArray(input.services)) {
    for (const svc of input.services) {
      await supabase
        .from("services")
        .update({
          name: svc.name.trim(),
          price: Math.max(0, Number(svc.price)),
          duration_minutes: Math.max(1, Number(svc.duration_minutes)),
        })
        .eq("id", svc.id);
    }
  }

  return { ok: true };
}

