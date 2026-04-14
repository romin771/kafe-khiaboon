-- ============================================================
-- Romin MVP — Supabase schema
-- Run this in the Supabase SQL Editor (Dashboard → SQL Editor)
-- ============================================================

-- 1. Photos table
create table public.photos (
  id             uuid        primary key default gen_random_uuid(),
  title          text,
  image_url      text        not null,
  storage_path   text        not null,
  is_published   boolean     not null default true,
  created_at     timestamptz not null default now(),
  extracted_text text,
  translated_text text
);

-- Migration (run this if the table already exists):
-- alter table public.photos add column if not exists extracted_text text;
-- alter table public.photos add column if not exists translated_text text;

-- 2. Row Level Security
alter table public.photos enable row level security;

-- Anyone (including anonymous visitors) can read published photos
create policy "Public read published photos"
  on public.photos
  for select
  using (is_published = true);

-- Only authenticated users (admin) can insert
create policy "Auth insert photos"
  on public.photos
  for insert
  to authenticated
  with check (true);

-- Only authenticated users can update
create policy "Auth update photos"
  on public.photos
  for update
  to authenticated
  using (true);

-- Only authenticated users can delete
create policy "Auth delete photos"
  on public.photos
  for delete
  to authenticated
  using (true);

-- Migration: add city column and public submissions support
-- Run in Supabase SQL Editor:
-- alter table public.photos add column if not exists city text;
--
-- Allow anonymous public submissions (is_published = false):
-- create policy "Public insert submissions"
--   on public.photos
--   for insert
--   to anon
--   with check (is_published = false);
