/**
 * Sessões de estudo focado (RF09). RN07: só é chamada quando um período de
 * FOCO chega ao fim — pausas nunca são gravadas.
 */
import { supabase } from '@/lib/supabase';

export async function registrarSessaoFocada({ conteudo_id, minutos_focados, iniciada_em }) {
  const { data, error } = await supabase
    .from('sessoes_estudo')
    .insert({
      conteudo_id,
      minutos_focados: Math.round(minutos_focados),
      iniciada_em: iniciada_em ? new Date(iniciada_em).toISOString() : null,
      concluida_em: new Date().toISOString(),
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

/** Todas as sessões (para o total geral e o histórico). */
export async function listarSessoes() {
  const { data, error } = await supabase
    .from('sessoes_estudo')
    .select('id, minutos_focados, concluida_em, conteudo:conteudos(titulo, materia_id, materia:materias(nome, cor_hex))')
    .order('concluida_em', { ascending: false });
  if (error) throw error;
  return data;
}
