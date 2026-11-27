export type UserRole = "customer" | "barber" | "admin";

export type QueueStatus =
  | "waiting"
  | "called"
  | "in_service"
  | "done"
  | "cancelled"
  | "no_show";

export interface DayHours {
  open: string;
  close: string;
  closed?: boolean;
}

export type ShopHours = Record<
  "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun",
  DayHours
>;

export interface Profile {
  id: string;
  role: UserRole;
  name: string | null;
  phone: string | null;
  locale: "en" | "ar";
  created_at: string;
}

export interface Shop {
  id: string;
  owner_id: string | null;
  name: string;
  name_ar?: string | null;
  slug: string;
  address: string | null;
  lat: number | null;
  lng: number | null;
  hours: ShopHours;
  avg_cut_minutes: number;
  chairs: number;
  no_show_window_minutes: number;
  is_open: boolean;
  created_at: string;
}

export interface Service {
  id: string;
  shop_id: string;
  name: string;
  name_ar: string | null;
  price: number;
  duration_minutes: number;
  sort_order: number;
}

export interface QueueEntry {
  id: string;
  shop_id: string;
  queue_date: string;
  number: number;
  customer_name: string;
  phone: string;
  service_id: string;
  status: QueueStatus;
  joined_at: string;
  called_at: string | null;
  started_at: string | null;
  finished_at: string | null;
  eta_minutes: number;
  push_subscription?: PushSubscriptionJSON | null;
}

/**
 * Sanitized queue entry safe to return to customers (never includes phone or push_subscription).
 */
export interface PublicQueueEntry {
  id: string;
  shop_id: string;
  queue_date: string;
  number: number;
  customer_name: string;
  service_id: string;
  status: QueueStatus;
  joined_at: string;
  called_at: string | null;
  started_at: string | null;
  finished_at: string | null;
  eta_minutes: number;
}

export interface WaitlistEntry {
  id: string;
  email: string;
  shop_name: string | null;
  created_at: string;
}
