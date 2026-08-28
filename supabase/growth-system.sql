-- KAFFIX Growth System
-- Run once in Supabase: SQL Editor → New query → paste this entire file → Run.
-- This tracks anonymous conversion events only. It does not collect customer names,
-- emails, IP addresses, message contents, or payment data.

create extension if not exists pgcrypto;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'owner'
  );
$$;

create table if not exists public.growth_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('site_visit', 'menu_view', 'whatsapp_click', 'order_click', 'qr_scan', 'review_click')),
  session_id uuid not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists growth_events_created_at_idx on public.growth_events (created_at desc);
create index if not exists growth_events_type_idx on public.growth_events (event_type, created_at desc);
alter table public.growth_events enable row level security;
drop policy if exists "Visitors can record anonymous growth events" on public.growth_events;
create policy "Visitors can record anonymous growth events" on public.growth_events for insert to anon, authenticated with check (true);
drop policy if exists "Only owner can read growth events" on public.growth_events;
create policy "Only owner can read growth events" on public.growth_events for select to authenticated using (public.is_owner());

create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  title_ar text not null,
  title_en text not null,
  body_ar text,
  body_en text,
  cta_ar text,
  cta_en text,
  link_url text,
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null default (now() + interval '7 days'),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.promotions enable row level security;
drop policy if exists "Visitors can read live promotions" on public.promotions;
create policy "Visitors can read live promotions" on public.promotions for select to anon, authenticated using (is_active = true and starts_at <= now() and ends_at >= now());
drop policy if exists "Owner can manage promotions" on public.promotions;
create policy "Owner can manage promotions" on public.promotions for all to authenticated using (public.is_owner()) with check (public.is_owner());

create table if not exists public.growth_checklists (
  id uuid primary key default gen_random_uuid(),
  month_key text not null unique,
  tasks jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.growth_checklists enable row level security;
drop policy if exists "Owner can manage growth checklists" on public.growth_checklists;
create policy "Owner can manage growth checklists" on public.growth_checklists for all to authenticated using (public.is_owner()) with check (public.is_owner());

create table if not exists public.case_studies (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  before_summary text,
  after_summary text,
  results jsonb not null default '{}'::jsonb,
  testimonial text,
  client_name text,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.case_studies enable row level security;
drop policy if exists "Visitors can read published case studies" on public.case_studies;
create policy "Visitors can read published case studies" on public.case_studies for select to anon, authenticated using (is_published = true);
drop policy if exists "Owner can manage case studies" on public.case_studies;
create policy "Owner can manage case studies" on public.case_studies for all to authenticated using (public.is_owner()) with check (public.is_owner());
