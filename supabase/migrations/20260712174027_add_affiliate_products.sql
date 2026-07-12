create table public.products (
  id uuid primary key default gen_random_uuid(), campaign_id uuid not null references public.campaigns(id) on delete cascade,
  name text not null, product_type text not null, affiliate_link text not null, optional_information text not null default '',
  reference_image_paths jsonb not null default '[]'::jsonb, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.section_products (
  section_id uuid not null references public.campaign_sections(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  position integer not null default 0, primary key (section_id, product_id)
);
alter table public.pins add column product_id uuid references public.products(id) on delete set null;
create index products_campaign_created_idx on public.products(campaign_id, created_at desc);
create index pins_product_created_idx on public.pins(product_id, created_at desc);
alter table public.products enable row level security;
alter table public.section_products enable row level security;
create policy "public products read" on public.products for select to anon, authenticated using (true);
create policy "public products insert" on public.products for insert to anon, authenticated with check (true);
create policy "public products update" on public.products for update to anon, authenticated using (true) with check (true);
create policy "public products delete" on public.products for delete to anon, authenticated using (true);
create policy "public section products read" on public.section_products for select to anon, authenticated using (true);
create policy "public section products insert" on public.section_products for insert to anon, authenticated with check (true);
create policy "public section products update" on public.section_products for update to anon, authenticated using (true) with check (true);
create policy "public section products delete" on public.section_products for delete to anon, authenticated using (true);
grant select, insert, update, delete on public.products, public.section_products to anon, authenticated;
