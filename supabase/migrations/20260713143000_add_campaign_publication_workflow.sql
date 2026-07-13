alter table public.campaigns
  add column publication_status text not null default 'published',
  add column published_at timestamptz,
  add column scheduled_at timestamptz,
  add constraint campaigns_publication_status_check
    check (publication_status in ('draft', 'scheduled', 'published')),
  add constraint campaigns_scheduled_at_check
    check (publication_status <> 'scheduled' or scheduled_at is not null);

update public.campaigns
set published_at = created_at
where publication_status = 'published';

alter table public.campaigns
  alter column publication_status set default 'draft';

create index campaigns_publication_idx
  on public.campaigns(publication_status, scheduled_at, published_at);
