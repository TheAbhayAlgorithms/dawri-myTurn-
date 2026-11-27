-- Ehleqli Initial Schema & Row Level Security (RLS)
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'barber', 'admin')),
  name TEXT,
  phone TEXT,
  locale TEXT NOT NULL DEFAULT 'en' CHECK (locale IN ('en', 'ar')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- 2. Shops
CREATE TABLE IF NOT EXISTS public.shops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  name_ar TEXT,
  slug TEXT NOT NULL UNIQUE,
  address TEXT,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  hours JSONB NOT NULL DEFAULT '{}'::jsonb,
  avg_cut_minutes INTEGER NOT NULL DEFAULT 12 CHECK (avg_cut_minutes > 0),
  chairs INTEGER NOT NULL DEFAULT 1 CHECK (chairs > 0),
  no_show_window_minutes INTEGER NOT NULL DEFAULT 5 CHECK (no_show_window_minutes > 0),
  is_open BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Shops are publicly readable"
  ON public.shops FOR SELECT
  USING (TRUE);

CREATE POLICY "Shop owners can update their own shop"
  ON public.shops FOR UPDATE
  USING (auth.uid() = owner_id);

CREATE POLICY "Authenticated barbers can create shops"
  ON public.shops FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

-- 3. Services
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  name_ar TEXT,
  price NUMERIC(10, 2) NOT NULL DEFAULT 10.00 CHECK (price >= 0),
  duration_minutes INTEGER NOT NULL DEFAULT 12 CHECK (duration_minutes > 0),
  sort_order INTEGER NOT NULL DEFAULT 0
);

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Services are publicly readable"
  ON public.services FOR SELECT
  USING (TRUE);

CREATE POLICY "Shop owners manage their services"
  ON public.services FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.shops s
      WHERE s.id = services.shop_id AND s.owner_id = auth.uid()
    )
  );

-- 4. Queue Entries
CREATE TABLE IF NOT EXISTS public.queue_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id UUID NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  queue_date DATE NOT NULL DEFAULT CURRENT_DATE,
  number INTEGER NOT NULL CHECK (number > 0),
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'waiting'
    CHECK (status IN ('waiting', 'called', 'in_service', 'done', 'cancelled', 'no_show')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  called_at TIMESTAMPTZ,
  started_at TIMESTAMPTZ,
  finished_at TIMESTAMPTZ,
  eta_minutes INTEGER NOT NULL DEFAULT 0,
  push_subscription JSONB
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_shop_date_number
  ON public.queue_entries (shop_id, queue_date, number);

-- Prevent duplicate active joins from the same phone number in one shop on the same day
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_phone
  ON public.queue_entries (shop_id, queue_date, phone)
  WHERE status IN ('waiting', 'called', 'in_service');

CREATE INDEX IF NOT EXISTS idx_queue_shop_date_status
  ON public.queue_entries (shop_id, queue_date, status);

ALTER TABLE public.queue_entries ENABLE ROW LEVEL SECURITY;

-- Only shop owners can read full queue_entries (which contain phone numbers).
-- Customers read sanitized data via the public_queue_entries view or server API routes.
CREATE POLICY "Shop owners can read their queue entries"
  ON public.queue_entries FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.shops s
      WHERE s.id = queue_entries.shop_id AND s.owner_id = auth.uid()
    )
  );

CREATE POLICY "Shop owners can update their queue entries"
  ON public.queue_entries FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.shops s
      WHERE s.id = queue_entries.shop_id AND s.owner_id = auth.uid()
    )
  );

CREATE POLICY "Shop owners can insert walk-ins"
  ON public.queue_entries FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.shops s
      WHERE s.id = queue_entries.shop_id AND s.owner_id = auth.uid()
    )
  );

-- Sanitized public view (never exposes phone or push_subscription)
CREATE OR REPLACE VIEW public.public_queue_entries AS
SELECT
  id,
  shop_id,
  queue_date,
  number,
  customer_name,
  service_id,
  status,
  joined_at,
  called_at,
  started_at,
  finished_at,
  eta_minutes
FROM public.queue_entries;

-- 5. Waitlist
CREATE TABLE IF NOT EXISTS public.waitlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  shop_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.waitlist ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can join waitlist"
  ON public.waitlist FOR INSERT
  WITH CHECK (TRUE);

-- Enable Realtime on queue_entries and shops
ALTER PUBLICATION supabase_realtime ADD TABLE public.queue_entries;
ALTER PUBLICATION supabase_realtime ADD TABLE public.shops;
