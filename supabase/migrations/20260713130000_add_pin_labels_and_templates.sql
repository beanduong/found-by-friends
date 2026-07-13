alter table public.pins add column label text;
alter table public.pins add column template text;

update public.pins
set label = case when product_id is null then 'Artikel-Pin' else 'Produkt-Pin' end
where label is null;
