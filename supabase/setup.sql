-- ============================================================
-- StylePoint - Supabase setup
-- Run once in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Creates tables, Row Level Security, storage buckets and the
-- atomic review-like function. Safe to re-run.
-- ============================================================

-- Products ---------------------------------------------------
create table if not exists public.products (
  id text primary key,
  title text not null,
  category text not null,
  category_label text default '',
  price numeric(10,2) not null default 0,
  old_price numeric(10,2),
  rating numeric(4,2) not null default 0,
  reviews integer not null default 0,
  badge text default '',
  art text,
  colors text[] not null default '{}',
  stock integer not null default 0,
  trending boolean not null default false,
  affiliate_url text default '',
  description text default '',
  features text[] not null default '{}',
  tags text[] not null default '{}',
  images text[] not null default '{}',
  video text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Categories -------------------------------------------------
create table if not exists public.categories (
  slug text primary key,
  label text not null,
  icon text not null default 'tag',
  created_at timestamptz not null default now()
);

-- Storefront announcements -----------------------------------
create table if not exists public.announcements (
  id text primary key,
  message text not null,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

-- Reviews ----------------------------------------------------
create table if not exists public.reviews (
  id text primary key,
  product_id text not null references public.products(id) on delete cascade,
  name text not null,
  rating integer not null check (rating between 1 and 5),
  text text not null default '',
  verified boolean not null default false,
  date text default 'Just now',
  images text[] not null default '{}',
  likes integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists reviews_product_id_idx on public.reviews(product_id);
create index if not exists reviews_created_at_idx on public.reviews(created_at desc);

-- Input limits (protect the free tier from oversized/spam payloads) ----
alter table public.reviews drop constraint if exists reviews_name_len;
alter table public.reviews add constraint reviews_name_len check (char_length(name) between 1 and 80) not valid;
alter table public.reviews drop constraint if exists reviews_text_len;
alter table public.reviews add constraint reviews_text_len check (char_length(text) <= 4000) not valid;
alter table public.reviews drop constraint if exists reviews_images_len;
alter table public.reviews add constraint reviews_images_len check (coalesce(array_length(images, 1), 0) <= 20) not valid;

-- Review likes (one row per reviewer device) ------------------
create table if not exists public.review_likes (
  review_id text not null references public.reviews(id) on delete cascade,
  client_id text not null,
  created_at timestamptz not null default now(),
  primary key (review_id, client_id)
);
alter table public.review_likes drop constraint if exists review_likes_client_len;
alter table public.review_likes add constraint review_likes_client_len check (char_length(client_id) between 8 and 64) not valid;

-- Activity log (every storefront/admin action for live analytics) ----
create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  event text not null,
  entity text not null default '',
  entity_id text,
  label text not null default '',
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists activity_log_created_at_idx on public.activity_log(created_at desc);
create index if not exists activity_log_event_idx on public.activity_log(event);

-- Affiliate clicks tracking -----------------------------------
create table if not exists public.affiliate_clicks (
  id text primary key default gen_random_uuid(),
  category_slug text not null references public.categories(slug) on delete cascade,
  count integer not null default 1,
  created_at timestamptz not null default now()
);
create index if not exists affiliate_clicks_category_idx on public.affiliate_clicks(category_slug);

-- Chat messages (affiliate channel) ---------------------------
create table if not exists public.chat_messages (
  id text primary key default gen_random_uuid(),
  message text not null,
  user_email text,
  created_at timestamptz not null default now()
);
create index if not exists chat_messages_created_idx on public.chat_messages(created_at desc);

-- Admin check -------------------------------------------------
-- Keep this email in sync with the ADMIN_EMAIL Vercel env var.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = 'hirahussain@gmail.com';
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- Row Level Security -----------------------------------------
alter table public.products enable row level security;
alter table public.categories enable row level security;
alter table public.announcements enable row level security;
alter table public.reviews enable row level security;
alter table public.review_likes enable row level security;
alter table public.activity_log enable row level security;
alter table public.affiliate_clicks enable row level security;
alter table public.chat_messages enable row level security;

drop policy if exists "products read" on public.products;
create policy "products read" on public.products for select using (true);
drop policy if exists "products insert admin" on public.products;
create policy "products insert admin" on public.products for insert to authenticated with check (public.is_admin());
drop policy if exists "products update admin" on public.products;
create policy "products update admin" on public.products for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "products delete admin" on public.products;
create policy "products delete admin" on public.products for delete to authenticated using (public.is_admin());

drop policy if exists "categories read" on public.categories;
create policy "categories read" on public.categories for select using (true);
drop policy if exists "categories insert admin" on public.categories;
create policy "categories insert admin" on public.categories for insert to authenticated with check (public.is_admin());
drop policy if exists "categories update admin" on public.categories;
create policy "categories update admin" on public.categories for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "categories delete admin" on public.categories;
create policy "categories delete admin" on public.categories for delete to authenticated using (public.is_admin());

drop policy if exists "affiliate_clicks read" on public.affiliate_clicks;
create policy "affiliate_clicks read" on public.affiliate_clicks for select using (true);
drop policy if exists "affiliate_clicks insert admin" on public.affiliate_clicks;
create policy "affiliate_clicks insert admin" on public.affiliate_clicks for insert to authenticated with check (public.is_admin());
drop policy if exists "affiliate_clicks update admin" on public.affiliate_clicks;
create policy "affiliate_clicks update admin" on public.affiliate_clicks for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "affiliate_clicks delete admin" on public.affiliate_clicks;
create policy "affiliate_clicks delete admin" on public.affiliate_clicks for delete to authenticated using (public.is_admin());

drop policy if exists "chat_messages read" on public.chat_messages;
create policy "chat_messages read" on public.chat_messages for select using (true);
drop policy if exists "chat_messages insert admin" on public.chat_messages;
create policy "chat_messages insert admin" on public.chat_messages for insert to authenticated with check (public.is_admin());
drop policy if exists "chat_messages update admin" on public.chat_messages;
create policy "chat_messages update admin" on public.chat_messages for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "chat_messages delete admin" on public.chat_messages;
create policy "chat_messages delete admin" on public.chat_messages for delete to authenticated using (public.is_admin());

drop policy if exists "announcements read" on public.announcements;
create policy "announcements read" on public.announcements for select using (true);
drop policy if exists "announcements insert admin" on public.announcements;
create policy "announcements insert admin" on public.announcements for insert to authenticated with check (public.is_admin());
drop policy if exists "announcements update admin" on public.announcements;
create policy "announcements update admin" on public.announcements for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "announcements delete admin" on public.announcements;
create policy "announcements delete admin" on public.announcements for delete to authenticated using (public.is_admin());

drop policy if exists "reviews read" on public.reviews;
create policy "reviews read" on public.reviews for select using (true);
drop policy if exists "reviews insert anon" on public.reviews;
create policy "reviews insert anon" on public.reviews for insert to anon with check (verified = false and likes = 0);
drop policy if exists "reviews insert auth" on public.reviews;
create policy "reviews insert auth" on public.reviews for insert to authenticated with check (public.is_admin() or (verified = false and likes = 0));
drop policy if exists "reviews update admin" on public.reviews;
create policy "reviews update admin" on public.reviews for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "reviews delete admin" on public.reviews;
create policy "reviews delete admin" on public.reviews for delete to authenticated using (public.is_admin());

drop policy if exists "review_likes read" on public.review_likes;
create policy "review_likes read" on public.review_likes for select using (true);

drop policy if exists "activity_log insert public" on public.activity_log;
create policy "activity_log insert public" on public.activity_log for insert to anon, authenticated with check (true);
drop policy if exists "activity_log read admin" on public.activity_log;
create policy "activity_log read admin" on public.activity_log for select to authenticated using (public.is_admin());
drop policy if exists "activity_log delete admin" on public.activity_log;
create policy "activity_log delete admin" on public.activity_log for delete to authenticated using (public.is_admin());

-- Table privileges (PostgREST needs these in addition to RLS) ---
grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;
grant select on public.announcements to anon, authenticated;
grant insert, update, delete on public.announcements to authenticated;
grant select on public.reviews to anon, authenticated;
grant insert on public.reviews to anon, authenticated;
grant insert, update, delete on public.reviews to authenticated;
grant insert on public.activity_log to anon, authenticated;
grant select, delete on public.activity_log to authenticated;
grant select on public.review_likes to anon, authenticated;
grant select on public.affiliate_clicks to anon, authenticated;
grant insert, update, delete on public.affiliate_clicks to authenticated;
grant select on public.chat_messages to anon, authenticated;
grant insert, update, delete on public.chat_messages to authenticated;

-- Atomic like toggle -----------------------------------------
create or replace function public.toggle_review_like(p_review_id text, p_client_id text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_liked boolean;
  v_count integer;
begin
  select exists (
    select 1 from public.review_likes
    where review_id = p_review_id and client_id = p_client_id
  ) into v_liked;

  if v_liked then
    delete from public.review_likes
    where review_id = p_review_id and client_id = p_client_id;
  else
    insert into public.review_likes (review_id, client_id)
    values (p_review_id, p_client_id)
    on conflict do nothing;
  end if;

  update public.reviews r
  set likes = (select count(*) from public.review_likes l where l.review_id = p_review_id)
  where r.id = p_review_id
  returning likes into v_count;

  return coalesce(v_count, 0);
end;
$$;

revoke all on function public.toggle_review_like(text, text) from public;
grant execute on function public.toggle_review_like(text, text) to anon, authenticated;

-- Storage buckets --------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('product-media', 'product-media', true, 52428800,
    array['image/jpeg','image/png','image/webp','image/gif','image/avif','image/bmp','image/heic','image/heif','image/tiff','image/svg+xml','video/mp4','video/webm','video/quicktime','video/x-msvideo','video/x-matroska','video/ogg','video/3gpp','video/x-flv','video/x-ms-wmv']),
  ('review-media', 'review-media', true, 10485760,
    array['image/jpeg','image/png','image/webp','image/gif','image/avif','image/bmp','image/heic','image/heif','image/tiff','image/svg+xml']),
  ('avatars', 'avatars', true, 5242880,
    array['image/jpeg','image/png','image/webp','image/gif','image/avif','image/bmp','image/heic','image/heif','image/tiff'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Storage policies (public read, admin write; reviews allow visitor uploads)
drop policy if exists "product media read" on storage.objects;
create policy "product media read" on storage.objects for select using (bucket_id = 'product-media');
drop policy if exists "product media upload" on storage.objects;
create policy "product media upload" on storage.objects for insert to authenticated with check (bucket_id = 'product-media' and public.is_admin());
drop policy if exists "product media update" on storage.objects;
create policy "product media update" on storage.objects for update to authenticated using (bucket_id = 'product-media' and public.is_admin()) with check (bucket_id = 'product-media' and public.is_admin());
drop policy if exists "product media delete" on storage.objects;
create policy "product media delete" on storage.objects for delete to authenticated using (bucket_id = 'product-media' and public.is_admin());

drop policy if exists "review media read" on storage.objects;
create policy "review media read" on storage.objects for select using (bucket_id = 'review-media');
drop policy if exists "review media upload" on storage.objects;
create policy "review media upload" on storage.objects for insert to anon, authenticated with check (bucket_id = 'review-media');
drop policy if exists "review media delete" on storage.objects;
create policy "review media delete" on storage.objects for delete to authenticated using (bucket_id = 'review-media' and public.is_admin());

-- Customer profile avatars: public read, owner can upload/update/delete their own folder
drop policy if exists "avatars read" on storage.objects;
create policy "avatars read" on storage.objects for select using (bucket_id = 'avatars');
drop policy if exists "avatars upload own" on storage.objects;
create policy "avatars upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "avatars update own" on storage.objects;
create policy "avatars update own" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "avatars delete own" on storage.objects;
create policy "avatars delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- Seed default categories (only when the table is empty) ------
insert into public.categories (slug, label, icon)
select v.slug, v.label, v.icon
from (values
  ('tech', 'Tech & Gadgets', 'tech'),
  ('audio', 'Audio', 'audio'),
  ('home', 'Home & Living', 'home'),
  ('fitness', 'Fitness', 'fitness'),
  ('gaming', 'Gaming', 'gaming'),
  ('wearables', 'Wearables', 'wearables'),
  ('beauty', 'Beauty', 'beauty'),
  ('smart-home', 'Smart Home', 'smart-home'),
  ('clothing', 'Clothing', 'clothing')
) as v(slug, label, icon)
where not exists (select 1 from public.categories);

-- Seed default categories (only when the table is empty) ------
insert into public.announcements (id, message, position)
select v.id, v.message, v.position
from (values
  ('u1', 'New season drops — up to 50% off', 0),
  ('u2', 'Free express shipping on orders over $75', 1),
  ('u3', 'Curated deals hand-picked weekly', 2)
) as v(id, message, position)
where not exists (select 1 from public.announcements);

-- Admin account ----------------------------------------------
-- Confirms the existing account. If this updates 0 rows, create the user in
-- Authentication -> Users -> Add user with "Auto Confirm User" enabled.
update auth.users
set email_confirmed_at = coalesce(email_confirmed_at, now())
where lower(email) = 'hirahussain@gmail.com';

-- Instant customer sign-up ------------------------------------
-- Marks new email/password accounts as confirmed immediately so customers can
-- sign in right after registering. Safe to re-run.
create or replace function public.auto_confirm_customer()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email_confirmed_at is null then
    new.email_confirmed_at = now();
  end if;
  return new;
end;
$$;

drop trigger if exists auto_confirm_customer on auth.users;
create trigger auto_confirm_customer
before insert on auth.users
for each row execute function public.auto_confirm_customer();

-- Confirm any accounts created before the trigger existed (safe to re-run).
update auth.users
set email_confirmed_at = coalesce(email_confirmed_at, now())
where email_confirmed_at is null;

-- Realtime ---------------------------------------------------
-- Enable Postgres change streams for the dashboard live activity feed.
alter table public.products replica identity full;
alter table public.reviews replica identity full;
alter table public.categories replica identity full;
alter table public.announcements replica identity full;
alter table public.affiliate_clicks replica identity full;
alter table public.chat_messages replica identity full;
alter table public.review_likes replica identity full;
alter table public.activity_log replica identity full;

do $$
declare
  t text;
begin
  foreach t in array array['products', 'reviews', 'categories', 'announcements', 'affiliate_clicks', 'chat_messages', 'review_likes', 'activity_log'] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception
      when duplicate_object then null;
      when undefined_object then null;
      when others then null;
    end;
  end loop;
end $$;
