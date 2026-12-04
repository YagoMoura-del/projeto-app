-- =============================================================================
-- RevisãoTech — migração de 04/12/2026
--   1. Cada matéria escolhe quais revisões usar (1, 7 e/ou 30 dias)
--   2. Espaço de fotos de perfil (Supabase Storage, bucket "avatares")
-- Pode ser executada mais de uma vez sem problema.
-- =============================================================================

-- 1. Revisões por matéria ------------------------------------------------------
alter table public.materias
  add column if not exists revisoes smallint[] not null default '{1,7,30}';

alter table public.materias drop constraint if exists materias_revisoes_validas;
alter table public.materias add constraint materias_revisoes_validas check (
  cardinality(revisoes) between 1 and 3
  and revisoes <@ array[1, 7, 30]::smallint[]
);

comment on column public.materias.revisoes is
  'Revisões usadas pelos tópicos desta matéria (subconjunto de 1, 7 e 30 dias; pelo menos uma).';

-- O motor de revisão passa a ler as revisões escolhidas na matéria.
-- Os números (1ª, 2ª, 3ª) seguem a ordem dos intervalos escolhidos.
create or replace function public.gerar_revisoes()
returns trigger
language plpgsql
security definer  -- o app não tem permissão de INSERT/UPDATE de datas em revisoes
set search_path = ''
as $$
declare
  intervalos smallint[];
begin
  select m.revisoes into intervalos
    from public.materias m
   where m.id = new.materia_id;

  if intervalos is null or cardinality(intervalos) = 0 then
    intervalos := array[1, 7, 30]::smallint[];
  end if;

  insert into public.revisoes (user_id, conteudo_id, numero, intervalo_dias, data_prevista)
  select new.user_id, new.id, (row_number() over (order by x.dias))::smallint, x.dias, new.data_estudo + x.dias
    from (select distinct unnest(intervalos) as dias) as x;

  return new;
end;
$$;

-- 2. Fotos de perfil -----------------------------------------------------------
-- Bucket público para leitura (a foto aparece no app), até 2 MB, só imagens.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatares', 'avatares', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Cada aluno só mexe na própria pasta: avatares/<id do usuário>/arquivo
drop policy if exists "avatares_ver_proprio" on storage.objects;
drop policy if exists "avatares_enviar_proprio" on storage.objects;
drop policy if exists "avatares_trocar_proprio" on storage.objects;
drop policy if exists "avatares_apagar_proprio" on storage.objects;

create policy "avatares_ver_proprio" on storage.objects for select to authenticated
  using (bucket_id = 'avatares' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatares_enviar_proprio" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatares' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatares_trocar_proprio" on storage.objects for update to authenticated
  using (bucket_id = 'avatares' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatares' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatares_apagar_proprio" on storage.objects for delete to authenticated
  using (bucket_id = 'avatares' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Confirmação (aparece no resultado do SQL Editor)
select
  (select count(*) from information_schema.columns
    where table_schema = 'public' and table_name = 'materias' and column_name = 'revisoes') as coluna_revisoes,
  (select count(*) from storage.buckets where id = 'avatares') as bucket_avatares,
  (select count(*) from pg_policies where schemaname = 'storage' and policyname like 'avatares_%') as politicas_avatares;
