-- =============================================================================
--  RevisãoTech — Homologação do banco: segurança (RLS) e regras de negócio
-- =============================================================================
--  Rode no Supabase > SQL Editor DEPOIS do schema.sql.
--  Tudo roda dentro de uma transação desfeita no final (ROLLBACK):
--  nenhum dado de teste fica no banco.
--
--  Resultado esperado: várias linhas "OK — ..." na aba de mensagens.
--  Se algo falhar, o script para com "FALHOU — ...".
-- =============================================================================

begin;

insert into auth.users (id, email)
values ('11111111-1111-1111-1111-111111111111', 'ana@teste.dev'),
       ('22222222-2222-2222-2222-222222222222', 'beto@teste.dev');

-- Simula o usuário logado (o mesmo que o Supabase faz com o JWT)
create or replace function pg_temp.logar_como(uid uuid)
returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', uid::text, true);
  execute 'set local role authenticated';
end $$;

-- ---------------------------------------------------------------------------
-- Ana cadastra uma matéria e um conteúdo estudado em 10/11/2026
-- ---------------------------------------------------------------------------
select pg_temp.logar_como('11111111-1111-1111-1111-111111111111');

insert into public.materias (id, nome, cor_hex)
values ('aaaaaaaa-0000-0000-0000-000000000001', 'Banco de Dados', '#4F46E5');

insert into public.conteudos (id, materia_id, titulo, dificuldade, data_estudo)
values ('aaaaaaaa-0000-0000-0000-000000000002',
        'aaaaaaaa-0000-0000-0000-000000000001', 'Normalização', 'dificil', '2026-11-10');

insert into public.sessoes_estudo (conteudo_id, minutos_focados)
values ('aaaaaaaa-0000-0000-0000-000000000002', 25);

do $$
declare datas text;
begin
  if (select user_id from public.materias limit 1) <> '11111111-1111-1111-1111-111111111111' then
    raise exception 'FALHOU — user_id deveria ser preenchido com auth.uid()';
  end if;
  raise notice 'OK — RN02: matéria pertence a quem a criou (user_id automático)';

  select string_agg(numero || ':' || data_prevista, ' ' order by numero) into datas
    from public.revisoes where conteudo_id = 'aaaaaaaa-0000-0000-0000-000000000002';
  if datas <> '1:2026-11-11 2:2026-11-17 3:2026-12-10' then
    raise exception 'FALHOU — RN05: datas geradas incorretas: %', datas;
  end if;
  raise notice 'OK — RN05: revisões geradas em +1, +7 e +30 dias (%)', datas;
end $$;

-- RN06: concluir a 1ª revisão
update public.revisoes set concluida_em = now()
 where conteudo_id = 'aaaaaaaa-0000-0000-0000-000000000002' and numero = 1;

-- Corrigir a data de estudo reagenda só as revisões pendentes
update public.conteudos set data_estudo = '2026-11-12'
 where id = 'aaaaaaaa-0000-0000-0000-000000000002';

do $$
declare datas text;
begin
  select string_agg(numero || ':' || data_prevista, ' ' order by numero) into datas
    from public.revisoes where conteudo_id = 'aaaaaaaa-0000-0000-0000-000000000002';
  if datas <> '1:2026-11-11 2:2026-11-19 3:2026-12-12' then
    raise exception 'FALHOU — reagendamento incorreto: %', datas;
  end if;
  raise notice 'OK — RN06: revisão concluída mantida no histórico; pendentes reagendadas (%)', datas;

  begin
    update public.revisoes set data_prevista = '2030-01-01'
     where conteudo_id = 'aaaaaaaa-0000-0000-0000-000000000002';
    raise exception 'FALHOU — o app conseguiu alterar a data prevista manualmente';
  exception when insufficient_privilege then
    raise notice 'OK — datas das revisões só podem ser definidas pelo motor do banco';
  end;

  begin
    insert into public.conteudos (materia_id, titulo, data_estudo)
    values ('aaaaaaaa-0000-0000-0000-000000000001', 'Futuro', current_date + 10);
    raise exception 'FALHOU — data de estudo no futuro foi aceita';
  exception when check_violation then
    raise notice 'OK — RN04: data de estudo no futuro é recusada';
  end;

  begin
    insert into public.conteudos (titulo) values ('Sem matéria');
    raise exception 'FALHOU — conteúdo sem matéria foi aceito';
  exception when not_null_violation then
    raise notice 'OK — RN03: conteúdo precisa estar vinculado a uma matéria';
  end;

  begin
    insert into public.sessoes_estudo (conteudo_id, minutos_focados)
    values ('aaaaaaaa-0000-0000-0000-000000000002', 0);
    raise exception 'FALHOU — sessão com 0 minuto foi aceita';
  exception when check_violation then
    raise notice 'OK — RN07: sessão sem tempo de foco é recusada';
  end;
end $$;

-- ---------------------------------------------------------------------------
-- Beto (outro usuário) não acessa nada da Ana
-- ---------------------------------------------------------------------------
reset role;
select pg_temp.logar_como('22222222-2222-2222-2222-222222222222');

do $$
declare n int;
begin
  if (select count(*) from public.materias) + (select count(*) from public.conteudos)
     + (select count(*) from public.revisoes) + (select count(*) from public.sessoes_estudo) <> 0 then
    raise exception 'FALHOU — Beto está vendo dados da Ana';
  end if;
  raise notice 'OK — SELECT isolado nas 4 tabelas';

  update public.materias set nome = 'hackeado';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FALHOU — Beto alterou dados da Ana'; end if;

  update public.revisoes set concluida_em = now();
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FALHOU — Beto concluiu revisão da Ana'; end if;
  raise notice 'OK — UPDATE bloqueado em registros de outro usuário';

  delete from public.materias;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'FALHOU — Beto excluiu dados da Ana'; end if;
  raise notice 'OK — DELETE bloqueado em registros de outro usuário';

  begin
    insert into public.materias (nome, user_id) values ('Falsa', '11111111-1111-1111-1111-111111111111');
    raise exception 'FALHOU — Beto inseriu registro em nome da Ana';
  exception when insufficient_privilege then
    raise notice 'OK — INSERT com user_id de outra pessoa é recusado';
  end;

  begin
    insert into public.conteudos (materia_id, titulo)
    values ('aaaaaaaa-0000-0000-0000-000000000001', 'Intruso');
    raise exception 'FALHOU — Beto criou conteúdo na matéria da Ana';
  exception when foreign_key_violation then
    raise notice 'OK — FK composta impede vincular conteúdo à matéria de outro usuário';
  end;
end $$;

-- ---------------------------------------------------------------------------
-- RN08: excluir a matéria apaga conteúdos, revisões e sessões
-- ---------------------------------------------------------------------------
reset role;
select pg_temp.logar_como('11111111-1111-1111-1111-111111111111');
delete from public.materias where id = 'aaaaaaaa-0000-0000-0000-000000000001';

do $$
begin
  if (select count(*) from public.conteudos) + (select count(*) from public.revisoes)
     + (select count(*) from public.sessoes_estudo) <> 0 then
    raise exception 'FALHOU — RN08: sobraram registros órfãos';
  end if;
  raise notice 'OK — RN08: matéria excluída levou conteúdos, revisões e sessões';
end $$;

-- ---------------------------------------------------------------------------
-- LGPD: excluir a própria conta apaga todos os dados do usuário
-- ---------------------------------------------------------------------------
insert into public.materias (nome) values ('Matéria temporária');
select public.excluir_minha_conta();
reset role;

do $$
begin
  if exists (select 1 from auth.users where id = '11111111-1111-1111-1111-111111111111') then
    raise exception 'FALHOU — conta da Ana não foi excluída';
  end if;
  if exists (select 1 from public.materias where user_id = '11111111-1111-1111-1111-111111111111') then
    raise exception 'FALHOU — dados da Ana continuaram no banco';
  end if;
  if not exists (select 1 from auth.users where id = '22222222-2222-2222-2222-222222222222') then
    raise exception 'FALHOU — a exclusão afetou outro usuário';
  end if;
  raise notice 'OK — LGPD: excluir_minha_conta() apaga só a conta e os dados de quem está logado';
end $$;

-- ---------------------------------------------------------------------------
-- Visitante sem login não acessa nada
-- ---------------------------------------------------------------------------
set local role anon;
do $$
begin
  perform count(*) from public.materias;
  raise exception 'FALHOU — anon conseguiu ler materias';
exception when insufficient_privilege then
  raise notice 'OK — visitante sem login não tem acesso às tabelas';
end $$;

reset role;
rollback;
