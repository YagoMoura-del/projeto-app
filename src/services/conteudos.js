import { supabase } from '@/lib/supabase';

const CAMPOS = 'id, materia_id, titulo, dificuldade, data_estudo, created_at';
const REVISOES = 'revisoes(id, numero, intervalo_dias, data_prevista, concluida_em)';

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

export async function listarTodosConteudos() {
  const { data, error } = await supabase
    .from('conteudos')
    .select(`${CAMPOS}, materia:materias(id, nome, cor_hex)`)
    .order('titulo', { ascending: true });
  if (error) throw error;
  return data;
}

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
