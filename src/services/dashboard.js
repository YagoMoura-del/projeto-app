/**
 * Dashboard e histórico (RF10). Busca os dados; o cálculo fica em
 * lib/metricas.js (função pura, testada sem banco).
 */
import { supabase } from '@/lib/supabase';
import { hojeISO, inicioDaSemana, paraDataISO } from '@/lib/datas';
import { calcularMetricas } from '@/lib/metricas';
import { listarHistoricoRevisoes } from './revisoes';
import { listarSessoes } from './sessoes';

export async function carregarDashboard({ agora = new Date(), periodoDias = 7 } = {}) {
  const [materiasRes, conteudosRes, revisoesRes, sessoes, historicoRevisoes] = await Promise.all([
    supabase.from('materias').select('id, nome, cor_hex').order('nome'),
    supabase.from('conteudos').select('id, materia_id, dificuldade'),
    supabase.from('revisoes').select('id, conteudo_id, data_prevista, concluida_em'),
    listarSessoes(),
    listarHistoricoRevisoes(30),
  ]);
  for (const r of [materiasRes, conteudosRes, revisoesRes]) if (r.error) throw r.error;

  return calcularMetricas({
    materias: materiasRes.data,
    conteudos: conteudosRes.data,
    revisoes: revisoesRes.data,
    sessoes,
    historicoRevisoes,
    hoje: hojeISO(agora),
    segundaISO: paraDataISO(inicioDaSemana(agora)),
    periodoDias,
  });
}
