-- ============================================================
-- StylePoint – Create affiliate_clicks & chat_messages tables
-- Run these in Supabase SQL Editor (two steps):
--   1) "Run without RLS"  → creates the tables
--   2) "Run and enable RLS" → adds Row‑Level‑Security policies
-- ============================================================

-- ------------------------------------------------------------
-- Step 1 – Create the tables (run without RLS)
-- ------------------------------------------------------------

-- affiliate_clicks table
create table if not exists public.affiliate_clicks (
  id text primary key default gen_random_uuid(),
  category_slug text not null references public.categories(slug) on delete cascade,
  count integer not null default 1,
  created_at timestamptz not null default now()
);
create index if not exists affiliate_clicks_category_idx on public.affiliate_clicks(category_slug);

-- chat_messages table
create table if not exists public.chat_messages (
  id text primary key default gen_random_uuid(),
  message text not null,
  user_email text,
  created_at timestamptz not null default now()
);
create index if not exists chat_messages_created_idx on public.chat_messages(created_at desc);

-- ------------------------------------------------------------
-- Step 2 – Add Row‑Level‑Security policies (run with RLS)
-- ------------------------------------------------------------

-- affiliate_clicks policies
grant select on public.affiliate_clicks to anon, authenticated;

drop policy if exists "affiliate_clicks read" on public.affiliate_clicks;
create policy "affiliate_clicks read" on public.affiliate_clicks for select using (true);

drop policy if exists "affiliate_clicks insert admin" on public.affiliate_clicks;
create policy "affiliate_clicks insert admin" on public.affiliate_clicks for insert to authenticated with check (public.is_admin());

drop policy if exists "affiliate_clicks update admin" on public.affiliate_clicks;
create policy "affiliate_clicks update admin" on public.affiliate_clicks for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "affiliate_clicks delete admin" on public.affiliate_clicks;
create policy "affiliate_clicks delete admin" on public.affiliate_clicks for delete to authenticated using (public.is_admin());


-- chat_messages policies
grant select on public.chat_messages to anon, authenticated;

drop policy if exists "chat_messages read" on public.chat_messages;
create policy "chat_messages read" on public.chat_messages for select using (true);

drop policy if exists "chat_messages insert admin" on public.chat_messages;
create policy "chat_messages insert admin" on public.chat_messages for insert to authenticated with check (public.is_admin());

drop policy if exists "chat_messages update admin" on public.chat_messages;
create policy "chat_messages update admin" on public.chat_messages for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "chat_messages delete admin" on public.chat_messages;
create policy "chat_messages delete admin" on public.chat_messages for delete to authenticated using (public.is_admin());

-- ------------------------------------------------------------
-- End of script
-- ------------------------------------------------------------