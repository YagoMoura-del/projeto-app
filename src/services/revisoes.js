import { supabase } from '@/lib/supabase';
import { hojeISO, somarDias } from '@/lib/datas';

const CAMPOS = `id, numero, intervalo_dias, data_prevista, concluida_em,
  conteudo:conteudos(id, titulo, dificuldade, data_estudo, materia:materias(id, nome, cor_hex))`;

export async function listarRevisoesPendentes({ hoje = hojeISO(), diasFuturos = 7 } = {}) {
  const { data, error } = await supabase
    .from('revisoes')
    .select(CAMPOS)
    .is('concluida_em', null)
    .lte('data_prevista', somarDias(hoje, diasFuturos))
    .order('data_prevista', { ascending: true });
  if (error) throw error;
  return data;
}

export async function concluirRevisao(id) {
  const { data, error } = await supabase
    .from('revisoes')
    .update({ concluida_em: new Date().toISOString() })
    .eq('id', id)
    .select(CAMPOS)
    .single();
  if (error) throw error;
  return data;
}

export async function desfazerConclusao(id) {
  const { error } = await supabase.from('revisoes').update({ concluida_em: null }).eq('id', id);
  if (error) throw error;
}

export async function listarHistoricoRevisoes(limite = 30) {
  const { data, error } = await supabase
    .from('revisoes')
    .select(CAMPOS)
    .not('concluida_em', 'is', null)
    .order('concluida_em', { ascending: false })
    .limit(limite);
  if (error) throw error;
  return data;
}
