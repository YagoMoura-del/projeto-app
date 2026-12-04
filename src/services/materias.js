/**
 * CRUD de Matérias (RF02). O user_id é preenchido pelo banco
 * (default auth.uid()) e a RLS garante que cada aluno só veja as suas.
 */
import { supabase } from '@/lib/supabase';
import { hojeISO } from '@/lib/datas';
import { resumirMateria } from '@/lib/revisao';

/** Lista as matérias com o resumo de cada uma (tópicos, revisões de hoje, dificuldade). */
export async function listarMaterias() {
  const { data, error } = await supabase
    .from('materias')
    .select('id, nome, cor_hex, revisoes_config:revisoes, created_at, conteudos(id, dificuldade, revisoes(data_prevista, concluida_em))')
    .order('nome', { ascending: true });
  if (error) throw error;
  const hoje = hojeISO();
  return data.map(({ conteudos, ...m }) => ({ ...m, ...resumirMateria(conteudos || [], hoje) }));
}

export async function buscarMateria(id) {
  const { data, error } = await supabase
    .from('materias')
    .select('id, nome, cor_hex, revisoes')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

/** Revisões aceitas: 1, 7 e/ou 30 dias (pelo menos uma), em ordem. */
export function normalizarRevisoes(lista) {
  const ok = [1, 7, 30].filter((d) => (lista || [1, 7, 30]).includes(d));
  return ok.length ? ok : [1, 7, 30];
}

export async function criarMateria({ nome, cor_hex, revisoes }) {
  const { data, error } = await supabase
    .from('materias')
    .insert({ nome: nome.trim(), cor_hex, revisoes: normalizarRevisoes(revisoes) })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function atualizarMateria(id, { nome, cor_hex, revisoes }) {
  const { data, error } = await supabase
    .from('materias')
    .update({ nome: nome.trim(), cor_hex, revisoes: normalizarRevisoes(revisoes) })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

/** RN08: o banco remove conteúdos, revisões e sessões em cascata (ON DELETE CASCADE). */
export async function excluirMateria(id) {
  const { error } = await supabase.from('materias').delete().eq('id', id);
  if (error) throw error;
}
