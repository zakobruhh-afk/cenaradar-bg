-- CenaRadar BG v1.2 Supabase schema
-- Paste this into Supabase SQL Editor and run it.

create table if not exists public.offers (
  id text primary key,
  store text not null,
  product_name text not null,
  brand text,
  category text not null default 'Друго',
  package_size text not null default '1 бр.',
  price numeric(10, 2) not null check (price > 0),
  old_price numeric(10, 2),
  currency text not null default 'лв',
  unit_price numeric(10, 2) not null check (unit_price > 0),
  unit_label text not null default 'лв/бр',
  is_promo boolean not null default false,
  valid_until text,
  last_checked_at text not null default 'database',
  source_url text not null default '#',
  tags text[] not null default '{}',
  source_type text not null default 'manual',
  created_at timestamptz not null default now()
);

alter table public.offers enable row level security;

-- MVP policies.
-- These are convenient for development, but not secure enough for a real public production app.
-- In a later version, we will add authentication and admin-only insert/delete.
drop policy if exists "Public can read offers" on public.offers;
create policy "Public can read offers"
on public.offers
for select
using (true);

drop policy if exists "Public can insert offers during MVP" on public.offers;
create policy "Public can insert offers during MVP"
on public.offers
for insert
with check (true);

drop policy if exists "Public can delete manual offers during MVP" on public.offers;
create policy "Public can delete manual offers during MVP"
on public.offers
for delete
using (source_type = 'manual');
