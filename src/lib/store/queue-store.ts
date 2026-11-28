import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import type { PublicQueueEntry, QueueEntry, QueueStatus, Service, Shop } from "@/types/database";

interface QueueDb {
  shop: Shop;
  services: Service[];
  entries: QueueEntry[];
}

const DB_PATH = path.join(os.tmpdir(), "dawri-queue-v2.json");

function todayDateStr(): string {
  return new Date().toISOString().slice(0, 10);
}

const DEFAULT_SHOP_ID = "11111111-1111-4111-8111-111111111111";
const DEFAULT_SERVICE_ID = "22222222-2222-4222-8222-222222222201";

function createInitialDb(): QueueDb {
  return {
    shop: {
      id: DEFAULT_SHOP_ID,
      owner_id: null,
      name: "CUT'S WITH ABHAY",
      name_ar: "CUT'S WITH ABHAY",
      slug: "cuts-with-abhay",
      address: null,
      lat: null,
      lng: null,
      hours: {
        mon: { open: "09:00", close: "22:00" },
        tue: { open: "09:00", close: "22:00" },
        wed: { open: "09:00", close: "22:00" },
        thu: { open: "09:00", close: "22:00" },
        fri: { open: "09:00", close: "22:00" },
        sat: { open: "09:00", close: "22:00" },
        sun: { open: "09:00", close: "22:00" },
      },
      avg_cut_minutes: 12,
      chairs: 1,
      no_show_window_minutes: 5,
      is_open: true,
      created_at: new Date().toISOString(),
    },
    services: [
      {
        id: DEFAULT_SERVICE_ID,
        shop_id: DEFAULT_SHOP_ID,
        name: "Haircut",
        name_ar: "حلاقة",
        price: 0,
        duration_minutes: 12,
        sort_order: 1,
      },
    ],
    entries: [],
  };
}

let memoryFallback: QueueDb | null = null;

function getKvConfig(): { url: string; token: string } | null {
  const url =
    process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token =
    process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return { url: url.replace(/\/$/, ""), token };
  return null;
}

export function isPersistentStoreConfigured(): boolean {
  return getKvConfig() !== null;
}

const KV_KEY = "dawri:queue:v2";

async function readDb(): Promise<QueueDb> {
  const kv = getKvConfig();
  if (kv) {
    try {
      const res = await fetch(`${kv.url}/get/${KV_KEY}`, {
        headers: { Authorization: `Bearer ${kv.token}` },
        cache: "no-store",
      });
      if (res.ok) {
        const json = (await res.json()) as { result?: string | null };
        if (json.result) {
          const parsed = JSON.parse(json.result) as QueueDb;
          if (parsed && parsed.shop && Array.isArray(parsed.entries)) {
            return parsed;
          }
        }
      }
    } catch {
      // fall through to createInitialDb
    }
    const fresh = createInitialDb();
    await writeDb(fresh);
    return fresh;
  }

  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, "utf-8");
      const parsed = JSON.parse(raw) as QueueDb;
      if (parsed && parsed.shop && Array.isArray(parsed.entries)) {
        return parsed;
      }
    }
  } catch {
    if (memoryFallback) return memoryFallback;
  }
  const fresh = createInitialDb();
  await writeDb(fresh);
  return fresh;
}

async function writeDb(db: QueueDb): Promise<void> {
  memoryFallback = db;
  const kv = getKvConfig();
  if (kv) {
    try {
      await fetch(`${kv.url}/set/${KV_KEY}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${kv.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(JSON.stringify(db)),
      });
      return;
    } catch {
      // ignore
    }
  }

  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch {
    // Keep memoryFallback if tmpdir is read-only
  }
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

export async function getShopBySlug(slug?: string): Promise<{
  shop: Shop;
  services: Service[];
  waitingCount: number;
  nowServingNumber: number | null;
}> {
  void slug;
  const db = await readDb();
  const today = todayDateStr();
  const todayEntries = db.entries.filter((e) => e.queue_date === today);
  const current = todayEntries.find((e) => e.status === "in_service" || e.status === "called");
  const waitingCount = todayEntries.filter((e) => e.status === "waiting").length;

  return {
    shop: db.shop,
    services: db.services,
    waitingCount,
    nowServingNumber: current?.number ?? null,
  };
}

export async function joinQueue(input: {
  slug?: string;
  customerName: string;
  phone: string;
  serviceId?: string;
}): Promise<
  | { entry: PublicQueueEntry; shop: Shop; aheadCount: number }
  | { error: string; status: number }
> {
  const cleanName = input.customerName.trim();
  const cleanPhone = input.phone.trim();

  if (!cleanName || cleanName.length < 2) {
    return { error: "Please enter your name (at least 2 characters).", status: 400 };
  }
  if (!cleanPhone || cleanPhone.length < 6) {
    return { error: "Please enter a valid phone number.", status: 400 };
  }

  const db = await readDb();
  const today = todayDateStr();
  const todayEntries = db.entries.filter((e) => e.queue_date === today);

  // Prevent duplicate active join with same phone number
  const duplicate = todayEntries.find(
    (e) =>
      e.phone === cleanPhone &&
      (e.status === "waiting" || e.status === "called" || e.status === "in_service")
  );
  if (duplicate) {
    const dupCurrent = todayEntries.find(
      (e) => e.status === "in_service" || e.status === "called"
    );
    let dupAhead = 0;
    if (duplicate.status === "waiting") {
      dupAhead =
        todayEntries.filter(
          (e) => e.status === "waiting" && e.number < duplicate.number
        ).length + (dupCurrent ? 1 : 0);
    }
    return { entry: sanitizeEntry(duplicate), shop: db.shop, aheadCount: dupAhead };
  }

  const maxNum = todayEntries.reduce((m, e) => Math.max(m, e.number), 0);
  const nextNum = maxNum + 1;

  const hasCurrent = todayEntries.some(
    (e) => e.status === "in_service" || e.status === "called"
  );
  const waitingAhead = todayEntries.filter((e) => e.status === "waiting").length;
  const aheadCount = hasCurrent ? waitingAhead + 1 : 0;

  const nowIso = new Date().toISOString();
  const newEntry: QueueEntry = {
    id: crypto.randomUUID(),
    shop_id: db.shop.id,
    queue_date: today,
    number: nextNum,
    customer_name: cleanName,
    phone: cleanPhone,
    service_id: input.serviceId || DEFAULT_SERVICE_ID,
    status: hasCurrent ? "waiting" : "in_service",
    joined_at: nowIso,
    called_at: hasCurrent ? null : nowIso,
    started_at: hasCurrent ? null : nowIso,
    finished_at: null,
    eta_minutes: aheadCount * db.shop.avg_cut_minutes,
  };

  db.entries.push(newEntry);
  await writeDb(db);
  return { entry: sanitizeEntry(newEntry), shop: db.shop, aheadCount };
}

export async function getQueueEntryStatus(entryId: string): Promise<{
  entry: PublicQueueEntry;
  shop: Shop;
  service: Service | null;
  aheadCount: number;
  nowServingNumber: number | null;
} | null> {
  const db = await readDb();
  const entry = db.entries.find((e) => e.id === entryId);
  if (!entry) return null;

  const sameDay = db.entries.filter((e) => e.queue_date === entry.queue_date);
  const current = sameDay.find(
    (e) => e.status === "in_service" || e.status === "called"
  );

  let aheadCount = 0;
  if (entry.status === "waiting") {
    const waitingBefore = sameDay.filter(
      (e) => e.status === "waiting" && e.number < entry.number
    ).length;
    aheadCount = waitingBefore + (current ? 1 : 0);
  }

  return {
    entry: {
      ...sanitizeEntry(entry),
      eta_minutes: aheadCount * db.shop.avg_cut_minutes,
    },
    shop: db.shop,
    service: db.services[0] ?? null,
    aheadCount,
    nowServingNumber: current?.number ?? null,
  };
}

export async function updateCustomerEntryAction(
  entryId: string,
  action: "leave" | "rejoin"
): Promise<{ entry: PublicQueueEntry } | { error: string; status: number }> {
  const db = await readDb();
  const idx = db.entries.findIndex((e) => e.id === entryId);
  if (idx === -1) return { error: "Queue entry not found.", status: 404 };

  const target = db.entries[idx];
  const today = todayDateStr();

  if (action === "leave") {
    const wasCurrent =
      target.status === "in_service" || target.status === "called";
    db.entries[idx] = { ...target, status: "cancelled" as QueueStatus };

    if (wasCurrent) {
      const nextWaiting = db.entries
        .filter((e) => e.queue_date === today && e.status === "waiting")
        .sort((a, b) => a.number - b.number)[0];
      if (nextWaiting) {
        const nIdx = db.entries.findIndex((e) => e.id === nextWaiting.id);
        const nowIso = new Date().toISOString();
        db.entries[nIdx] = {
          ...nextWaiting,
          status: "in_service",
          called_at: nowIso,
          started_at: nowIso,
        };
      }
    }
  } else {
    const todayEntries = db.entries.filter((e) => e.queue_date === today);
    const maxNum = todayEntries.reduce((m, e) => Math.max(m, e.number), 0);
    const hasCurrent = todayEntries.some(
      (e) => e.status === "in_service" || e.status === "called"
    );
    const nowIso = new Date().toISOString();
    db.entries[idx] = {
      ...target,
      status: hasCurrent ? "waiting" : "in_service",
      number: maxNum + 1,
      joined_at: nowIso,
      called_at: hasCurrent ? null : nowIso,
      started_at: hasCurrent ? null : nowIso,
      finished_at: null,
    };
  }

  await writeDb(db);
  return { entry: sanitizeEntry(db.entries[idx]) };
}

export interface DashboardState {
  shop: Shop;
  registeredCount: number;
  waitingCount: number;
  currentEntry: QueueEntry | null;
  waitingEntries: QueueEntry[];
  persistent: boolean;
}

export async function getDashboardState(): Promise<DashboardState> {
  const db = await readDb();
  const today = todayDateStr();
  const todayEntries = db.entries
    .filter((e) => e.queue_date === today)
    .sort((a, b) => a.number - b.number);

  const activeEntries = todayEntries.filter(
    (e) =>
      e.status === "waiting" ||
      e.status === "called" ||
      e.status === "in_service"
  );
  const currentEntry =
    activeEntries.find(
      (e) => e.status === "in_service" || e.status === "called"
    ) ?? null;
  const waitingEntries = activeEntries.filter((e) => e.status === "waiting");

  return {
    shop: db.shop,
    registeredCount: todayEntries.filter((e) => e.status !== "cancelled").length,
    waitingCount: waitingEntries.length,
    currentEntry,
    waitingEntries,
    persistent: isPersistentStoreConfigured(),
  };
}

export async function advanceQueue(action: {
  type: "done" | "reset";
  entryId?: string;
}): Promise<{ ok: true }> {
  const db = await readDb();
  const today = todayDateStr();
  const nowIso = new Date().toISOString();

  if (action.type === "reset") {
    db.entries = [];
    await writeDb(db);
    return { ok: true };
  }

  if (action.type === "done") {
    const currentIdx = action.entryId
      ? db.entries.findIndex((e) => e.id === action.entryId)
      : db.entries.findIndex(
          (e) =>
            e.queue_date === today &&
            (e.status === "in_service" || e.status === "called")
        );

    if (currentIdx !== -1) {
      db.entries[currentIdx] = {
        ...db.entries[currentIdx],
        status: "done",
        finished_at: nowIso,
      };
    }

    const nextWaiting = db.entries
      .filter((e) => e.queue_date === today && e.status === "waiting")
      .sort((a, b) => a.number - b.number)[0];

    if (nextWaiting) {
      const nextIdx = db.entries.findIndex((e) => e.id === nextWaiting.id);
      db.entries[nextIdx] = {
        ...nextWaiting,
        status: "in_service",
        called_at: nowIso,
        started_at: nowIso,
      };
    }

    await writeDb(db);
  }

  return { ok: true };
}
