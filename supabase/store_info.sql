-- Editable store details (name, contact, socials, payment notes).
-- Anyone can read (the storefront needs it); only logged-in admins can write.
create table if not exists public.store_info (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.store_info enable row level security;

drop policy if exists "store_info public read" on public.store_info;
drop policy if exists "store_info admin insert" on public.store_info;
drop policy if exists "store_info admin update" on public.store_info;

create policy "store_info public read" on public.store_info
  for select to anon, authenticated using (true);
create policy "store_info admin insert" on public.store_info
  for insert to authenticated with check (true);
create policy "store_info admin update" on public.store_info
  for update to authenticated using (true) with check (true);

insert into public.store_info (id, data) values (1, '{}'::jsonb)
on conflict (id) do nothing;
