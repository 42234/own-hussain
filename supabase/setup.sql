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
alter table public.reviews enable row level security;
alter table public.review_likes enable row level security;

drop policy if exists "products read" on public.products;
create policy "products read" on public.products for select using (true);
drop policy if exists "products insert admin" on public.products;
create policy "products insert admin" on public.products for insert to authenticated with check (public.is_admin());
drop policy if exists "products update admin" on public.products;
create policy "products update admin" on public.products for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "products delete admin" on public.products;
create policy "products delete admin" on public.products for delete to authenticated using (public.is_admin());

drop policy if exists "reviews read" on public.reviews;
create policy "reviews read" on public.reviews for select using (true);
drop policy if exists "reviews insert anon" on public.reviews;
create policy "reviews insert anon" on public.reviews for insert to anon with check (verified = false and likes = 0);
drop policy if exists "reviews insert auth" on public.reviews;
create policy "reviews insert auth" on public.reviews for insert to authenticated with check (public.is_admin());
drop policy if exists "reviews update admin" on public.reviews;
create policy "reviews update admin" on public.reviews for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "reviews delete admin" on public.reviews;
create policy "reviews delete admin" on public.reviews for delete to authenticated using (public.is_admin());

-- Table privileges (PostgREST needs these in addition to RLS) ---
grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.reviews to anon, authenticated;
grant insert on public.reviews to anon, authenticated;
grant insert, update, delete on public.reviews to authenticated;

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
    array['image/jpeg','image/png','image/webp','image/gif','image/avif','image/bmp','image/heic','image/heif','image/tiff','image/svg+xml'])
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

-- Admin account ----------------------------------------------
-- Confirms the existing account. If this updates 0 rows, create the user in
-- Authentication -> Users -> Add user with "Auto Confirm User" enabled.
update auth.users
set email_confirmed_at = coalesce(email_confirmed_at, now())
where lower(email) = 'hirahussain@gmail.com';
