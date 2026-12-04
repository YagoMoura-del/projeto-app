/**
 * Conteúdos estudados (RF03, RF04). As 3 revisões de cada conteúdo são
 * criadas pelo próprio banco (trigger gerar_revisoes — RN05).
 */
import { supabase } from '@/lib/supabase';

const CAMPOS = 'id, materia_id, titulo, dificuldade, data_estudo, created_at';
const REVISOES = 'revisoes(id, numero, intervalo_dias, data_prevista, concluida_em)';

/** Conteúdos de uma matéria, cada um com sua agenda de revisões. */
export async function listarConteudosDaMateria(materiaId) {
  const { data, error } = await supabase
    .from('conteudos')
    .select(`${CAMPOS}, ${REVISOES}`)
    .eq('materia_id', materiaId)
    .order('data_estudo', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data.map((c) => ({ ...c, revisoes: [...(c.revisoes || [])].sort((a, b) => a.numero - b.numero) }));
}

/** Todos os conteúdos do aluno, com a matéria (seletor do Pomodoro). */
export async function listarTodosConteudos() {
  const { data, error } = await supabase
    .from('conteudos')
    .select(`${CAMPOS}, materia:materias(id, nome, cor_hex)`)
    .order('titulo', { ascending: true });
  if (error) throw error;
  return data;
}

/**
 * Busca um conteúdo com as revisões.
 * Importante: as revisões são criadas/reagendadas por TRIGGERS no banco.
 * Se pedirmos as revisões junto com o insert/update (mesma instrução), o
 * banco devolve a "foto" de antes do trigger (revisões vazias ou antigas).
 * Por isso buscamos de novo, numa segunda consulta.
 */
async function buscarConteudo(id) {
  const { data, error } = await supabase.from('conteudos').select(`${CAMPOS}, ${REVISOES}`).eq('id', id).single();
  if (error) throw error;
  return { ...data, revisoes: [...(data.revisoes || [])].sort((a, b) => a.numero - b.numero) };
}

export async function criarConteudo({ materia_id, titulo, dificuldade, data_estudo }) {
  const { data, error } = await supabase
    .from('conteudos')
    .insert({ materia_id, titulo: titulo.trim(), dificuldade, data_estudo })
    .select('id')
    .single();
  if (error) throw error;
  return buscarConteudo(data.id);
}

/** Editar a data de estudo reagenda só as revisões pendentes (trigger no banco). */
export async function atualizarConteudo(id, { titulo, dificuldade, data_estudo }) {
  const { data, error } = await supabase
    .from('conteudos')
    .update({ titulo: titulo.trim(), dificuldade, data_estudo })
    .eq('id', id)
    .select('id')
    .single();
  if (error) throw error;
  return buscarConteudo(data.id);
}

export async function excluirConteudo(id) {
  const { error } = await supabase.from('conteudos').delete().eq('id', id);
  if (error) throw error;
}
