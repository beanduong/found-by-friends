create table public.campaigns (
  id uuid primary key default gen_random_uuid(), slug text not null unique,
  name text not null, headline text not null, intro text not null default '',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.campaign_sections (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  title text not null, description text not null default '', affiliate_links jsonb not null default '[]'::jsonb,
  image_path text, position integer not null default 0, created_at timestamptz not null default now()
);
create table public.pins (
  id uuid primary key default gen_random_uuid(), campaign_id uuid references public.campaigns(id) on delete cascade,
  product_type text, image_path text not null, title text not null, description text not null,
  affiliate_link text not null, created_at timestamptz not null default now()
);
create index campaign_sections_campaign_position_idx on public.campaign_sections(campaign_id, position);
create index pins_campaign_created_idx on public.pins(campaign_id, created_at desc);
alter table public.campaigns enable row level security;
alter table public.campaign_sections enable row level security;
alter table public.pins enable row level security;
create policy "public campaigns read" on public.campaigns for select to anon, authenticated using (true);
create policy "public campaigns write" on public.campaigns for all to anon, authenticated using (true) with check (true);
create policy "public sections read" on public.campaign_sections for select to anon, authenticated using (true);
create policy "public sections write" on public.campaign_sections for all to anon, authenticated using (true) with check (true);
create policy "public pins read" on public.pins for select to anon, authenticated using (true);
create policy "public pins write" on public.pins for all to anon, authenticated using (true) with check (true);
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pin-images', 'pin-images', true, 15728640, array['image/jpeg']) on conflict (id) do nothing;
create policy "public pin images read" on storage.objects for select to anon, authenticated using (bucket_id = 'pin-images');
create policy "public pin images insert" on storage.objects for insert to anon, authenticated with check (bucket_id = 'pin-images');
create policy "public pin images delete" on storage.objects for delete to anon, authenticated using (bucket_id = 'pin-images');
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.campaigns, public.campaign_sections, public.pins to anon, authenticated;
