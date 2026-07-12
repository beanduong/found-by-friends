insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-references',
  'product-references',
  true,
  52428800,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy "public product references read"
on storage.objects for select to anon, authenticated
using (bucket_id = 'product-references');

create policy "public product references insert"
on storage.objects for insert to anon, authenticated
with check (bucket_id = 'product-references');

create policy "public product references delete"
on storage.objects for delete to anon, authenticated
using (bucket_id = 'product-references');
