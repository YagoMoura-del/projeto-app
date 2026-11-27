/**
 * Painel de revisões (RF06), conclusão (RF07) e histórico (RN06).
 */
import { supabase } from '@/lib/supabase';
import { hojeISO, somarDias } from '@/lib/datas';

const CAMPOS = `id, numero, intervalo_dias, data_prevista, concluida_em,
  conteudo:conteudos(id, titulo, dificuldade, data_estudo, materia:materias(id, nome, cor_hex))`;

/** Pendentes: atrasadas + hoje + futuras até `diasFuturos` à frente. */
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

/** RF07: marca como concluída registrando a data de realização. */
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

/** Desfaz uma conclusão feita por engano: a revisão volta para o painel. */
export async function desfazerConclusao(id) {
  const { error } = await supabase.from('revisoes').update({ concluida_em: null }).eq('id', id);
  if (error) throw error;
}

/** RN06: histórico das últimas revisões concluídas. */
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
