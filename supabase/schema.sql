-- Chilling: tablas, permisos y almacenamiento de fotos.
-- Pegar completo en Supabase > SQL Editor y ejecutar. Se puede repetir sin romper nada.

-- 1. Quién puede administrar la tienda ----------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

drop policy if exists "admins: ver mi registro" on public.admins;
create policy "admins: ver mi registro" on public.admins
  for select to authenticated using (user_id = auth.uid());

-- 2. Productos ----------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 120),
  description text not null default '' check (char_length(description) <= 2000),
  price integer not null check (price > 0),
  category text not null check (char_length(trim(category)) between 1 and 40),
  sizes text[] not null check (cardinality(sizes) > 0),
  colors text[] not null default '{}',
  images text[] not null default '{}',
  available boolean not null default true,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

drop policy if exists "productos: lectura pública" on public.products;
create policy "productos: lectura pública" on public.products
  for select to anon, authenticated using (true);

drop policy if exists "productos: crear solo admin" on public.products;
create policy "productos: crear solo admin" on public.products
  for insert to authenticated with check (public.is_admin());

drop policy if exists "productos: editar solo admin" on public.products;
create policy "productos: editar solo admin" on public.products
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "productos: borrar solo admin" on public.products;
create policy "productos: borrar solo admin" on public.products
  for delete to authenticated using (public.is_admin());

-- Precio en promoción (opcional). Si existe y es menor que `price`, es el que se cobra.
alter table public.products add column if not exists sale_price integer;
alter table public.products drop constraint if exists products_sale_price_check;
alter table public.products add constraint products_sale_price_check
  check (sale_price is null or (sale_price > 0 and sale_price < price));

-- 3. Ajustes de la tienda (una sola fila) -------------------------------------
create table if not exists public.settings (
  id integer primary key default 1 check (id = 1),
  whatsapp text not null check (whatsapp ~ '^[0-9]{10,15}$')
);

insert into public.settings (id, whatsapp)
values (1, '573245177612')
on conflict (id) do nothing;

alter table public.settings enable row level security;

drop policy if exists "ajustes: lectura pública" on public.settings;
create policy "ajustes: lectura pública" on public.settings
  for select to anon, authenticated using (true);

drop policy if exists "ajustes: editar solo admin" on public.settings;
create policy "ajustes: editar solo admin" on public.settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- 4. Permisos de la API -------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on public.products, public.settings to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant update on public.settings to authenticated;
grant select on public.admins to authenticated;

-- 5. Fotos --------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "fotos: ver solo admin" on storage.objects;
create policy "fotos: ver solo admin" on storage.objects
  for select to authenticated using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "fotos: subir solo admin" on storage.objects;
create policy "fotos: subir solo admin" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "fotos: borrar solo admin" on storage.objects;
create policy "fotos: borrar solo admin" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images' and public.is_admin());
