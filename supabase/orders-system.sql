-- Orders system: table + Row Level Security policies
-- Reconstructed from the live, working Kaffix Supabase project on 2026-08-27.
-- Run this once per new client project (after Supabase project creation,
-- and after the is_staff() helper function already exists from the core setup).

create table orders (
  id uuid not null default gen_random_uuid() primary key,
  order_code text not null,
  items jsonb not null,
  total numeric not null,
  currency text not null default 'SAR'::text,
  customer_name text,
  fulfillment text not null,
  preferred_time text,
  notes text,
  status text not null default 'new'::text,
  created_at timestamp with time zone not null default now()
);

alter table orders enable row level security;

-- Customers (including anonymous, not-logged-in visitors) can place an order.
create policy "Customers can place orders" on orders
for insert
to anon, authenticated
with check (true);

-- Only staff (admin/owner) can view the order list.
create policy "Staff can view orders" on orders
for select
to authenticated
using (is_staff());

-- Only staff can update an order (e.g. marking it done).
create policy "Staff can update orders" on orders
for update
to authenticated
using (is_staff())
with check (is_staff());

-- Only staff can delete an order.
create policy "Staff can delete orders" on orders
for delete
using (is_staff());

-- NOTE: there is currently NO automatic retention/cleanup job for old orders.
-- Orders accumulate indefinitely unless manually deleted via the admin panel.
-- If a 30-day auto-delete policy is wanted later, it needs to be built as
-- either a pg_cron scheduled job or a Supabase Edge Function on a schedule —
-- neither exists yet as of this file's writing.
