-- Informes genómicos en PDF: almacenamiento privado. Ruta de cada archivo: <finca_id>/<animal_id>.pdf
-- Solo entra quien tiene sesión y permiso de "animales" en esa finca; los enlaces de descarga son firmados y caducan.
begin;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('informes', 'informes', false, 15728640, array['application/pdf'])
on conflict (id) do update set public = false, file_size_limit = 15728640, allowed_mime_types = array['application/pdf'];

create or replace function public.nivel_informe(ruta text) returns integer
language sql stable set search_path = public as $$
  select case when ruta ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[^/]+$'
    then public.nivel(split_part(ruta, '/', 1)::uuid, 'hojas_vida_v1') else 0 end
$$;
revoke execute on function public.nivel_informe(text) from public, anon;
grant execute on function public.nivel_informe(text) to authenticated;

drop policy if exists informes_ver on storage.objects;
create policy informes_ver on storage.objects for select to authenticated
  using (bucket_id = 'informes' and public.nivel_informe(name) >= 1);
drop policy if exists informes_subir on storage.objects;
create policy informes_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'informes' and public.nivel_informe(name) >= 2);
drop policy if exists informes_reemplazar on storage.objects;
create policy informes_reemplazar on storage.objects for update to authenticated
  using (bucket_id = 'informes' and public.nivel_informe(name) >= 2)
  with check (bucket_id = 'informes' and public.nivel_informe(name) >= 2);
drop policy if exists informes_borrar on storage.objects;
create policy informes_borrar on storage.objects for delete to authenticated
  using (bucket_id = 'informes' and public.nivel_informe(name) >= 2
         and public.puede_eliminar(split_part(name, '/', 1)::uuid));
commit;
