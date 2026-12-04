-- =============================================================================
--  RevisãoTech — Esquema do banco de dados (Supabase / PostgreSQL)
--  Documento de Visão v1.0
-- =============================================================================
--  Como usar: Supabase > SQL Editor > New query > cole este arquivo > Run.
--  O script pode ser executado mais de uma vez sem erro.
--
--  auth.users (1) ──< materias (1) ──< conteudos (1) ──< revisoes
--                                                   (1) ──< sessoes_estudo
--
--  Regras de negócio garantidas pelo banco:
--    RN01 — e-mail único: garantido pelo Supabase Auth (auth.users)
--    RN02 — cada matéria pertence a um único usuário (user_id + RLS)
--    RN03 — conteúdo sempre vinculado a uma matéria existente (FK NOT NULL)
--    RN04 — conteúdo exige data de estudo e dificuldade (NOT NULL)
--    RN05 — revisões geradas automaticamente em +1, +7 e +30 dias (trigger)
--    RN06 — revisão concluída guarda a data de realização (histórico)
--    RN07 — sessões só com minutos de foco (> 0)
--    RN08 — excluir matéria apaga conteúdos, revisões e sessões (CASCADE)
--    RNF03 — LGPD: RLS em todas as tabelas + exclusão total da conta
--    RNF04 — senhas: armazenadas pelo Supabase Auth com hash bcrypt
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 0. Migração: remove a estrutura da versão anterior (tabela "topicos"), se existir
-- -----------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'sessoes_estudo' and column_name = 'topico_id') then
    drop table public.sessoes_estudo cascade;
  end if;
end $$;
drop table if exists public.topicos cascade;

-- -----------------------------------------------------------------------------
-- 1. Tipos
-- -----------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'nivel_dificuldade') then
    create type public.nivel_dificuldade as enum ('facil', 'medio', 'dificil');
  end if;
end $$;

-- -----------------------------------------------------------------------------
-- 2. materias
-- -----------------------------------------------------------------------------
create table if not exists public.materias (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid()
                references auth.users (id) on delete cascade,
  nome        text not null check (char_length(trim(nome)) between 1 and 60),
  cor_hex     text not null default '#4F46E5'
                check (cor_hex ~ '^#[0-9A-Fa-f]{6}$'),
  -- Revisões usadas pelos tópicos desta matéria (1, 7 e/ou 30 dias; pelo menos uma)
  revisoes    smallint[] not null default '{1,7,30}'
                constraint materias_revisoes_validas
                check (cardinality(revisoes) between 1 and 3 and revisoes <@ array[1, 7, 30]::smallint[]),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  -- Usada pelas FKs compostas das tabelas filhas (ver conteudos)
  constraint materias_id_user_unique unique (id, user_id)
);
comment on table public.materias is 'Disciplinas do estudante (RF02).';

-- -----------------------------------------------------------------------------
-- 3. conteudos (conteúdos estudados)
-- -----------------------------------------------------------------------------
create table if not exists public.conteudos (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid()
                 references auth.users (id) on delete cascade,
  materia_id   uuid not null,                                     -- RN03
  titulo       text not null check (char_length(trim(titulo)) between 1 and 120),
  dificuldade  public.nivel_dificuldade not null default 'medio',  -- RN04 / RF04
  data_estudo  date not null default current_date,                 -- RN04
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),

  constraint conteudos_id_user_unique unique (id, user_id),
  -- FK composta: o conteúdo só pode apontar para matéria do MESMO usuário.
  -- ON DELETE CASCADE atende à RN08.
  constraint conteudos_materia_fk
    foreign key (materia_id, user_id)
    references public.materias (id, user_id)
    on delete cascade
);
comment on table public.conteudos is 'Conteúdos estudados, vinculados a uma matéria (RF03).';

-- -----------------------------------------------------------------------------
-- 4. revisoes (agenda 1-7-30 de cada conteúdo)
-- -----------------------------------------------------------------------------
create table if not exists public.revisoes (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid()
                   references auth.users (id) on delete cascade,
  conteudo_id    uuid not null,
  numero         smallint not null check (numero between 1 and 3),   -- 1ª, 2ª, 3ª
  intervalo_dias smallint not null check (intervalo_dias in (1, 7, 30)),
  data_prevista  date not null,                                      -- RN05
  concluida_em   timestamptz,                                        -- RN06 (null = pendente)
  created_at     timestamptz not null default now(),

  constraint revisoes_numero_unico unique (conteudo_id, numero),
  constraint revisoes_conteudo_fk
    foreign key (conteudo_id, user_id)
    references public.conteudos (id, user_id)
    on delete cascade
);
comment on table public.revisoes is 'Revisões agendadas em +1, +7 e +30 dias da data de estudo (RF05).';

-- -----------------------------------------------------------------------------
-- 5. sessoes_estudo (tempo líquido do Pomodoro)
-- -----------------------------------------------------------------------------
create table if not exists public.sessoes_estudo (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null default auth.uid()
                     references auth.users (id) on delete cascade,
  conteudo_id      uuid not null,
  minutos_focados  integer not null check (minutos_focados between 1 and 180), -- RN07
  iniciada_em      timestamptz,
  concluida_em     timestamptz not null default now(),
  created_at       timestamptz not null default now(),

  constraint sessoes_conteudo_fk
    foreign key (conteudo_id, user_id)
    references public.conteudos (id, user_id)
    on delete cascade
);
comment on table public.sessoes_estudo is 'Períodos de FOCO concluídos. Pausas nunca são gravadas (RN07).';

-- -----------------------------------------------------------------------------
-- 6. Índices (RNF05 — consultas abaixo de 2 s)
-- -----------------------------------------------------------------------------
create index if not exists idx_materias_user          on public.materias (user_id, nome);
create index if not exists idx_conteudos_materia      on public.conteudos (materia_id);
create index if not exists idx_conteudos_user         on public.conteudos (user_id);
create index if not exists idx_revisoes_painel        on public.revisoes (user_id, data_prevista) where concluida_em is null;
create index if not exists idx_revisoes_historico     on public.revisoes (user_id, concluida_em) where concluida_em is not null;
create index if not exists idx_revisoes_conteudo      on public.revisoes (conteudo_id);
create index if not exists idx_sessoes_user_data      on public.sessoes_estudo (user_id, concluida_em);
create index if not exists idx_sessoes_conteudo       on public.sessoes_estudo (conteudo_id);

-- -----------------------------------------------------------------------------
-- 7. Triggers
-- -----------------------------------------------------------------------------

-- 7.1 updated_at automático
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_materias_updated_at on public.materias;
create trigger trg_materias_updated_at before update on public.materias
  for each row execute function public.set_updated_at();

drop trigger if exists trg_conteudos_updated_at on public.conteudos;
create trigger trg_conteudos_updated_at before update on public.conteudos
  for each row execute function public.set_updated_at();

-- 7.2 RN05 — Motor de revisão espaçada.
-- Ao registrar um conteúdo, cria as revisões escolhidas na matéria somando
-- +1, +7 e/ou +30 dias corridos à data do estudo. Fica no banco para que
-- a agenda seja gerada mesmo que o app falhe no meio do caminho.
create or replace function public.gerar_revisoes()
returns trigger
language plpgsql
security definer  -- o app não tem permissão de INSERT/UPDATE de datas em revisoes
set search_path = ''
as $$
declare
  intervalos smallint[];
begin
  -- Usa as revisões escolhidas na matéria (padrão 1, 7 e 30 dias)
  select m.revisoes into intervalos from public.materias m where m.id = new.materia_id;
  if intervalos is null or cardinality(intervalos) = 0 then
    intervalos := array[1, 7, 30]::smallint[];
  end if;

  insert into public.revisoes (user_id, conteudo_id, numero, intervalo_dias, data_prevista)
  select new.user_id, new.id, (row_number() over (order by x.dias))::smallint, x.dias, new.data_estudo + x.dias
    from (select distinct unnest(intervalos) as dias) as x;
  return new;
end;
$$;

drop trigger if exists trg_conteudos_gerar_revisoes on public.conteudos;
create trigger trg_conteudos_gerar_revisoes after insert on public.conteudos
  for each row execute function public.gerar_revisoes();

-- 7.3 Se o aluno corrigir a data de estudo, reagenda só as revisões pendentes.
create or replace function public.reagendar_revisoes()
returns trigger
language plpgsql
security definer  -- o app não tem permissão de INSERT/UPDATE de datas em revisoes
set search_path = ''
as $$
begin
  update public.revisoes
     set data_prevista = new.data_estudo + intervalo_dias
   where conteudo_id = new.id
     and concluida_em is null;
  return new;
end;
$$;

drop trigger if exists trg_conteudos_reagendar on public.conteudos;
create trigger trg_conteudos_reagendar after update of data_estudo on public.conteudos
  for each row when (old.data_estudo is distinct from new.data_estudo)
  execute function public.reagendar_revisoes();

-- 7.4 Data de estudo não pode estar no futuro (tolerância de 1 dia por fuso horário)
create or replace function public.validar_data_estudo()
returns trigger language plpgsql as $$
begin
  if new.data_estudo > current_date + 1 then
    raise exception 'A data de estudo não pode estar no futuro'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_conteudos_validar_data on public.conteudos;
create trigger trg_conteudos_validar_data before insert or update of data_estudo on public.conteudos
  for each row execute function public.validar_data_estudo();

-- -----------------------------------------------------------------------------
-- 8. Row Level Security (RN02, RNF03)
--    Cada usuário só enxerga e altera as próprias linhas: auth.uid() = user_id
-- -----------------------------------------------------------------------------
do $$
declare
  t text;
  op text;
begin
  foreach t in array array['materias', 'conteudos', 'revisoes', 'sessoes_estudo'] loop
    execute format('alter table public.%I enable row level security', t);

    foreach op in array array['select', 'insert', 'update', 'delete'] loop
      execute format('drop policy if exists %I on public.%I', t || '_' || op || '_proprio', t);
    end loop;

    execute format($p$create policy %I on public.%I for select to authenticated
                     using ((select auth.uid()) = user_id)$p$, t || '_select_proprio', t);
    execute format($p$create policy %I on public.%I for insert to authenticated
                     with check ((select auth.uid()) = user_id)$p$, t || '_insert_proprio', t);
    execute format($p$create policy %I on public.%I for update to authenticated
                     using ((select auth.uid()) = user_id)
                     with check ((select auth.uid()) = user_id)$p$, t || '_update_proprio', t);
    execute format($p$create policy %I on public.%I for delete to authenticated
                     using ((select auth.uid()) = user_id)$p$, t || '_delete_proprio', t);

    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- As revisões são criadas pelo banco (trigger). O app só pode marcar/desmarcar
-- a conclusão — não pode inventar datas nem apagar revisões avulsas.
revoke insert, delete on public.revisoes from authenticated;
revoke update on public.revisoes from authenticated;
grant update (concluida_em) on public.revisoes to authenticated;

-- -----------------------------------------------------------------------------
-- 9. LGPD — direito de exclusão (RNF03)
--    Apaga a conta do próprio usuário; o CASCADE remove todos os seus dados.
--    SECURITY DEFINER é necessário porque auth.users não é acessível ao app,
--    mas a função só apaga a linha de quem está logado (auth.uid()).
-- -----------------------------------------------------------------------------
create or replace function public.excluir_minha_conta()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Usuário não autenticado' using errcode = 'insufficient_privilege';
  end if;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.excluir_minha_conta() from public, anon;
grant execute on function public.excluir_minha_conta() to authenticated;


-- -----------------------------------------------------------------------------
-- 10. Fotos de perfil (Supabase Storage) — ver supabase/migracoes/2026-12-04_*.sql
--     Bucket "avatares" público para leitura; cada aluno só grava em avatares/<seu id>/
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatares', 'avatares', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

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
