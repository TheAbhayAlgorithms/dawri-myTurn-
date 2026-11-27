import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment."
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const defaultHours = {
  mon: { open: "09:00", close: "22:00" },
  tue: { open: "09:00", close: "22:00" },
  wed: { open: "09:00", close: "22:00" },
  thu: { open: "09:00", close: "23:00" },
  fri: { open: "13:30", close: "23:30" },
  sat: { open: "09:00", close: "23:00" },
  sun: { open: "10:00", close: "21:00" },
};

async function seed() {
  console.log("Seeding Ehleqli demo data...");

  const { data: shop, error: shopErr } = await supabase
    .from("shops")
    .upsert(
      {
        name: "Abu Khaled Barbers",
        name_ar: "صالون أبو خالد",
        slug: "abu-khaled-barbers",
        address: "Al Olaya St, Riyadh",
        hours: defaultHours,
        avg_cut_minutes: 12,
        chairs: 1,
        no_show_window_minutes: 5,
        is_open: true,
      },
      { onConflict: "slug" }
    )
    .select()
    .single();

  if (shopErr || !shop) {
    throw new Error(`Failed to seed shop: ${shopErr?.message}`);
  }

  // Seed services
  const { data: existingServices } = await supabase
    .from("services")
    .select("id")
    .eq("shop_id", shop.id);

  let cutServiceId: string | undefined;

  if (!existingServices || existingServices.length === 0) {
    const { data: insertedServices, error: svcErr } = await supabase
      .from("services")
      .insert([
        {
          shop_id: shop.id,
          name: "Cut",
          name_ar: "حلاقة شعر",
          price: 10,
          duration_minutes: 12,
          sort_order: 1,
        },
        {
          shop_id: shop.id,
          name: "Beard",
          name_ar: "تحديد لحية",
          price: 5,
          duration_minutes: 8,
          sort_order: 2,
        },
        {
          shop_id: shop.id,
          name: "Full",
          name_ar: "حلاقة كاملة",
          price: 14,
          duration_minutes: 20,
          sort_order: 3,
        },
      ])
      .select();

    if (svcErr) {
      throw new Error(`Failed to seed services: ${svcErr.message}`);
    }
    cutServiceId = insertedServices?.[0]?.id;
  } else {
    cutServiceId = existingServices[0].id;
  }

  // Seed sample queue entries for today if none exist
  const today = new Date().toISOString().slice(0, 10);
  const { data: existingQueue } = await supabase
    .from("queue_entries")
    .select("id")
    .eq("shop_id", shop.id)
    .eq("queue_date", today);

  if ((!existingQueue || existingQueue.length === 0) && cutServiceId) {
    const now = Date.now();
    const { error: qErr } = await supabase.from("queue_entries").insert([
      {
        shop_id: shop.id,
        queue_date: today,
        number: 11,
        customer_name: "Tariq",
        phone: "+966500000011",
        service_id: cutServiceId,
        status: "in_service",
        joined_at: new Date(now - 20 * 60000).toISOString(),
        called_at: new Date(now - 8 * 60000).toISOString(),
        started_at: new Date(now - 6 * 60000).toISOString(),
        eta_minutes: 0,
      },
      {
        shop_id: shop.id,
        queue_date: today,
        number: 12,
        customer_name: "Omar",
        phone: "+966500000012",
        service_id: cutServiceId,
        status: "waiting",
        joined_at: new Date(now - 15 * 60000).toISOString(),
        eta_minutes: 0,
      },
      {
        shop_id: shop.id,
        queue_date: today,
        number: 13,
        customer_name: "Zaid",
        phone: "+966500000013",
        service_id: cutServiceId,
        status: "waiting",
        joined_at: new Date(now - 10 * 60000).toISOString(),
        eta_minutes: 12,
      },
    ]);

    if (qErr) {
      throw new Error(`Failed to seed queue entries: ${qErr.message}`);
    }
  }

  console.log("Seed complete for shop:", shop.slug);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
