-- ============================================================================
-- TerraLease: Complete PostgreSQL Schema, RLS Policies, Storage & Seed Data
-- Run this script in your Supabase Project -> SQL Editor
-- ============================================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. TABLES
-- ============================================================================

-- Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text not null default '',
  phone text default '',
  role text not null default 'tenant' check (role in ('landowner', 'tenant', 'admin')),
  id_verification_status text not null default 'unverified' check (id_verification_status in ('unverified', 'pending', 'verified')),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Land Listings
create table if not exists public.land_listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  category text not null check (category in ('Agricultural', 'Commercial', 'Industrial', 'Residential Plot', 'Solar/Renewable')),
  description text not null default '',
  state text not null,
  district text not null,
  village_city text not null default '',
  survey_number text not null default '',
  latitude double precision not null,
  longitude double precision not null,
  area_value numeric not null check (area_value > 0),
  area_unit text not null default 'Acres' check (area_unit in ('Acres', 'Hectares', 'Sq.Ft', 'Cents')),
  water_source text not null default 'None',
  road_access text not null default 'Unpaved Road',
  electricity boolean not null default false,
  fencing boolean not null default false,
  rent_amount numeric not null check (rent_amount >= 0),
  currency text not null default 'INR' check (currency in ('INR', 'USD')),
  billing_cycle text not null default 'Monthly' check (billing_cycle in ('Monthly', 'Yearly')),
  security_deposit numeric not null default 0 check (security_deposit >= 0),
  min_duration_months integer not null default 12 check (min_duration_months >= 1),
  max_duration_months integer not null default 60 check (max_duration_months >= min_duration_months),
  allowed_usage text not null default '',
  photos text[] not null default '{}',
  ownership_doc_url text,
  status text not null default 'pending_verification' check (status in ('draft', 'pending_verification', 'published', 'leased', 'rejected')),
  is_verified boolean not null default false,
  views_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Lease Applications
create table if not exists public.lease_applications (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.land_listings(id) on delete cascade,
  tenant_id uuid not null references public.profiles(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  proposed_duration_months integer not null check (proposed_duration_months >= 1),
  proposed_rent numeric not null check (proposed_rent >= 0),
  preferred_visit_date date,
  visit_notes text default '',
  message text default '',
  status text not null default 'Inquiry Sent' check (status in ('Inquiry Sent', 'Site Visit Scheduled', 'Approved', 'Active Lease', 'Rejected')),
  agreed_terms text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Messages (Inquiry & Negotiation Thread per Application)
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.lease_applications(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

-- Saved Lands (Tenant Bookmarks)
create table if not exists public.saved_lands (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.land_listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, listing_id)
);

-- Helpful Indexes
create index if not exists idx_land_listings_status on public.land_listings(status);
create index if not exists idx_land_listings_category on public.land_listings(category);
create index if not exists idx_land_listings_owner on public.land_listings(owner_id);
create index if not exists idx_lease_applications_tenant on public.lease_applications(tenant_id);
create index if not exists idx_lease_applications_owner on public.lease_applications(owner_id);
create index if not exists idx_messages_application on public.messages(application_id);

-- ============================================================================
-- 2. FUNCTIONS & TRIGGERS
-- ============================================================================

-- Auto-update updated_at column
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_profiles_updated on public.profiles;
create trigger on_profiles_updated
  before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists on_land_listings_updated on public.land_listings;
create trigger on_land_listings_updated
  before update on public.land_listings
  for each row execute function public.handle_updated_at();

drop trigger if exists on_lease_applications_updated on public.lease_applications;
create trigger on_lease_applications_updated
  before update on public.lease_applications
  for each row execute function public.handle_updated_at();

-- Auto-create profile row when a new auth user registers
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    coalesce(nullif(new.raw_user_meta_data->>'role', ''), 'tenant')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Increment listing views safely
create or replace function public.increment_listing_views(listing_uuid uuid)
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  update public.land_listings
  set views_count = views_count + 1
  where id = listing_uuid;
end;
$$;

-- Helper to check admin role
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ============================================================================
-- 3. ROW LEVEL SECURITY (RLS)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.land_listings enable row level security;
alter table public.lease_applications enable row level security;
alter table public.messages enable row level security;
alter table public.saved_lands enable row level security;

-- PROFILES POLICIES
drop policy if exists "Public profiles are viewable by everyone" on public.profiles;
create policy "Public profiles are viewable by everyone"
  on public.profiles for select
  using (true);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin());

-- LAND LISTINGS POLICIES
drop policy if exists "Published listings are viewable by everyone" on public.land_listings;
create policy "Published listings are viewable by everyone"
  on public.land_listings for select
  using (
    status = 'published'
    or auth.uid() = owner_id
    or public.is_admin()
  );

drop policy if exists "Owners can insert their own listings" on public.land_listings;
create policy "Owners can insert their own listings"
  on public.land_listings for insert
  with check (auth.uid() = owner_id);

drop policy if exists "Owners and admins can update listings" on public.land_listings;
create policy "Owners and admins can update listings"
  on public.land_listings for update
  using (auth.uid() = owner_id or public.is_admin());

drop policy if exists "Owners can delete their own listings" on public.land_listings;
create policy "Owners can delete their own listings"
  on public.land_listings for delete
  using (auth.uid() = owner_id or public.is_admin());

-- LEASE APPLICATIONS POLICIES
drop policy if exists "Involved parties can view lease applications" on public.lease_applications;
create policy "Involved parties can view lease applications"
  on public.lease_applications for select
  using (auth.uid() = tenant_id or auth.uid() = owner_id or public.is_admin());

drop policy if exists "Tenants can create lease applications" on public.lease_applications;
create policy "Tenants can create lease applications"
  on public.lease_applications for insert
  with check (auth.uid() = tenant_id);

drop policy if exists "Involved parties can update lease applications" on public.lease_applications;
create policy "Involved parties can update lease applications"
  on public.lease_applications for update
  using (auth.uid() = tenant_id or auth.uid() = owner_id);

-- MESSAGES POLICIES
drop policy if exists "Involved parties can view messages" on public.messages;
create policy "Involved parties can view messages"
  on public.messages for select
  using (
    exists (
      select 1 from public.lease_applications la
      where la.id = application_id
        and (la.tenant_id = auth.uid() or la.owner_id = auth.uid())
    )
  );

drop policy if exists "Involved parties can send messages" on public.messages;
create policy "Involved parties can send messages"
  on public.messages for insert
  with check (
    auth.uid() = sender_id
    and exists (
      select 1 from public.lease_applications la
      where la.id = application_id
        and (la.tenant_id = auth.uid() or la.owner_id = auth.uid())
    )
  );

-- SAVED LANDS POLICIES
drop policy if exists "Users can view their own saved lands" on public.saved_lands;
create policy "Users can view their own saved lands"
  on public.saved_lands for select
  using (auth.uid() = user_id);

drop policy if exists "Users can save lands" on public.saved_lands;
create policy "Users can save lands"
  on public.saved_lands for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can unsave lands" on public.saved_lands;
create policy "Users can unsave lands"
  on public.saved_lands for delete
  using (auth.uid() = user_id);

-- ============================================================================
-- 4. STORAGE BUCKET ('land-media')
-- ============================================================================

insert into storage.buckets (id, name, public)
values ('land-media', 'land-media', true)
on conflict (id) do nothing;

drop policy if exists "Public read access for land-media" on storage.objects;
create policy "Public read access for land-media"
  on storage.objects for select
  using (bucket_id = 'land-media');

drop policy if exists "Authenticated users can upload to land-media" on storage.objects;
create policy "Authenticated users can upload to land-media"
  on storage.objects for insert
  with check (bucket_id = 'land-media' and auth.role() = 'authenticated');

drop policy if exists "Users can delete their own land-media files" on storage.objects;
create policy "Users can delete their own land-media files"
  on storage.objects for delete
  using (bucket_id = 'land-media' and auth.uid() = owner);

-- ============================================================================
-- 5. REALISTIC SEED DATA (6 Sample Listings)
-- ============================================================================

do $$
declare
  demo_owner_id uuid := '11111111-1111-4111-8111-111111111111';
begin
  -- Create a demo landowner in auth.users if not present (for seed FK integrity)
  insert into auth.users (
    id, instance_id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at
  ) values (
    demo_owner_id,
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'demo.landowner@terralease.example.com',
    crypt('DemoPass123!', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Rameshwar Rao","phone":"+91 98450 11223","role":"landowner"}'::jsonb,
    now(),
    now()
  )
  on conflict (id) do nothing;

  insert into public.profiles (id, email, full_name, phone, role, id_verification_status)
  values (
    demo_owner_id,
    'demo.landowner@terralease.example.com',
    'Rameshwar Rao',
    '+91 98450 11223',
    'landowner',
    'verified'
  )
  on conflict (id) do update set id_verification_status = 'verified';

  -- Insert 6 realistic seed listings across Agricultural, Commercial, and Solar/Renewable
  insert into public.land_listings (
    id, owner_id, title, category, description, state, district, village_city,
    survey_number, latitude, longitude, area_value, area_unit,
    water_source, road_access, electricity, fencing,
    rent_amount, currency, billing_cycle, security_deposit,
    min_duration_months, max_duration_months, allowed_usage,
    photos, status, is_verified, views_count
  ) values
  (
    'aaaa1111-1111-4111-8111-111111111101',
    demo_owner_id,
    '12-Acre Irrigated Organic Farmland near Nashik',
    'Agricultural',
    'Fertile black cotton soil plot with year-round canal and borewell irrigation. Ideal for organic horticulture, vineyards, or polyhouse farming. Includes a 400 sq.ft tool shed.',
    'Maharashtra', 'Nashik', 'Niphad', 'SY-142/2A',
    20.0764, 74.1066, 12, 'Acres',
    'Borewell + Canal', '24ft Tar Road', true, true,
    45000, 'INR', 'Monthly', 150000, 12, 120,
    'Organic farming, horticulture, greenhouse/polyhouse cultivation. No chemical waste dumping.',
    array[
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1200&q=80'
    ],
    'published', true, 148
  ),
  (
    'aaaa1111-1111-4111-8111-111111111102',
    demo_owner_id,
    '8.5-Acre Coconut & Spice Grove in Pollachi',
    'Agricultural',
    'Well-maintained alluvial soil plantation with 3-phase agricultural power connection, drip irrigation lines installed, and direct panchayat road frontage.',
    'Tamil Nadu', 'Coimbatore', 'Pollachi', 'SF-88/1B',
    10.6582, 77.0087, 8.5, 'Acres',
    'Open Well + Drip', '30ft Paved Road', true, true,
    38000, 'INR', 'Monthly', 120000, 24, 180,
    'Intercropping, dairy farming, agro-tourism, or sustainable plantation management.',
    array[
      'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1200&q=80'
    ],
    'published', true, 96
  ),
  (
    'aaaa1111-1111-4111-8111-111111111103',
    demo_owner_id,
    'Highway-Facing Commercial Logistics Yard (25,000 Sq.Ft)',
    'Commercial',
    'Prime corner commercial plot 300m from NH-44 with heavy-vehicle turning radius, leveled gravel surface, perimeter compound wall, and 24/7 security gate.',
    'Karnataka', 'Bengaluru Rural', 'Devanahalli', 'SY-310/4',
    13.2473, 77.7124, 25000, 'Sq.Ft',
    'Municipal + Borewell', 'NH-44 Service Road (60ft)', true, true,
    115000, 'INR', 'Monthly', 400000, 24, 120,
    'Warehousing, EV charging hub, fleet parking, prefabricated showroom, or cold storage.',
    array[
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1565514020179-026b92b84bb6?auto=format&fit=crop&w=1200&q=80'
    ],
    'published', true, 214
  ),
  (
    'aaaa1111-1111-4111-8111-111111111104',
    demo_owner_id,
    '1.8-Acre Retail & EV Hub Plot on Ahmedabad-Vadodara Corridor',
    'Commercial',
    'High-visibility non-agricultural (NA) commercial land ideal for highway food plaza, EV supercharging station, or regional distribution center.',
    'Gujarat', 'Anand', 'Vasad', 'BLK-45/A',
    22.4567, 73.0631, 1.8, 'Acres',
    'Borewell', '4-Lane State Highway', true, false,
    95000, 'INR', 'Monthly', 300000, 36, 240,
    'Commercial retail, EV charging station, logistics hub, or drive-thru dining.',
    array[
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1200&q=80'
    ],
    'published', true, 132
  ),
  (
    'aaaa1111-1111-4111-8111-111111111105',
    demo_owner_id,
    '25-Acre High-Irradiance Solar Park Land in Bikaner',
    'Solar/Renewable',
    'Flat, shadow-free arid parcel located 1.8 km from a 33kV/132kV substation. Clear single-owner title with 25-year long-term renewable lease availability.',
    'Rajasthan', 'Bikaner', 'Nokha', 'KH-712/9',
    27.5580, 73.4730, 25, 'Acres',
    'None (Dry Zone)', '20ft Gravel Approach', false, true,
    600000, 'INR', 'Yearly', 300000, 60, 300,
    'Utility-scale solar PV installation, battery energy storage systems (BESS), or agrivoltaics.',
    array[
      'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=1200&q=80'
    ],
    'published', true, 189
  ),
  (
    'aaaa1111-1111-4111-8111-111111111106',
    demo_owner_id,
    '15-Hectare Wind & Solar Hybrid Tract in Kutch',
    'Solar/Renewable',
    'Contiguous flat barren land with high wind-solar hybrid potential. Grid evacuation feasibility pre-assessed; fenced boundary pillars already installed.',
    'Gujarat', 'Kutch', 'Bhuj', 'SUR-904/3',
    23.2420, 69.6669, 15, 'Hectares',
    'None', '24ft WBM Road', false, true,
    18000, 'USD', 'Yearly', 10000, 120, 360,
    'Solar PV farm, wind-solar hybrid generation, green hydrogen pilot facility.',
    array[
      'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1200&q=80'
    ],
    'published', true, 165
  )
  on conflict (id) do nothing;
end $$;
