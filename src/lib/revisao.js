import { diferencaEmDias, hojeISO, somarDias } from './datas';

export const INTERVALOS_DIAS = [1, 7, 30];

export const DIFICULDADES = {
  facil: { rotulo: 'Fácil', cor: '#15803D', fundo: '#DCFCE7', peso: 1 },
  medio: { rotulo: 'Médio', cor: '#A1490A', fundo: '#FEF3C7', peso: 2 },
  dificil: { rotulo: 'Difícil', cor: '#B91C1C', fundo: '#FEE2E2', peso: 3 },
};

export const LISTA_DIFICULDADES = Object.keys(DIFICULDADES);

export function gerarAgenda(dataEstudo, intervalos = INTERVALOS_DIAS) {
  return INTERVALOS_DIAS.filter((d) => intervalos.includes(d)).map((dias, i) => ({
    numero: i + 1,
    intervalo_dias: dias,
    data_prevista: somarDias(dataEstudo, dias),
  }));
}

export function descreverIntervalos(intervalos = INTERVALOS_DIAS) {
  const l = INTERVALOS_DIAS.filter((d) => (intervalos || INTERVALOS_DIAS).includes(d));
  const lista = l.length ? l : INTERVALOS_DIAS;
  const texto = lista.length === 1 ? String(lista[0]) : `${lista.slice(0, -1).join(', ')} e ${lista[lista.length - 1]}`;
  return `${texto} ${lista[lista.length - 1] === 1 ? 'dia' : 'dias'}`;
}

export function statusDaRevisao(revisao, hoje = hojeISO()) {
  if (revisao.concluida_em) return 'concluida';
  if (revisao.data_prevista < hoje) return 'atrasada';
  if (revisao.data_prevista === hoje) return 'hoje';
  return 'futura';
}

function ordenarPorPrioridade(a, b) {
  const pa = DIFICULDADES[a.conteudo?.dificuldade]?.peso ?? 0;
  const pb = DIFICULDADES[b.conteudo?.dificuldade]?.peso ?? 0;
  if (a.data_prevista !== b.data_prevista) return a.data_prevista < b.data_prevista ? -1 : 1;
  return pb - pa;
}

export function separarPainel(revisoes, hoje = hojeISO()) {
  const painel = { atrasadas: [], hoje: [], futuras: [] };
  for (const r of revisoes) {
    const s = statusDaRevisao(r, hoje);
    if (s === 'atrasada') painel.atrasadas.push(r);
    else if (s === 'hoje') painel.hoje.push(r);
    else if (s === 'futura') painel.futuras.push(r);
  }
  painel.atrasadas.sort(ordenarPorPrioridade);
  painel.hoje.sort(ordenarPorPrioridade);
  painel.futuras.sort(ordenarPorPrioridade);
  return painel;
}

export function validarDataEstudo(dataISO, hoje = hojeISO()) {
  if (!dataISO || !/^\d{4}-\d{2}-\d{2}$/.test(dataISO)) return 'Informe a data em que você estudou.';
  if (dataISO > hoje) return 'A data de estudo não pode estar no futuro.';
  if (diferencaEmDias(dataISO, hoje) > 365) return 'Use uma data dos últimos 12 meses.';
  return null;
}

export function rotuloRevisao(revisao) {
  const dias = revisao.intervalo_dias;
  return `${revisao.numero}ª revisão · +${dias} dia${dias > 1 ? 's' : ''}`;
}

export function resumirMateria(conteudos, hoje = hojeISO()) {
  const contagem = { facil: 0, medio: 0, dificil: 0 };
  let revisoesHoje = 0;
  let atrasadas = 0;
  let feitas = 0;
  let total = 0;
  let proxima = null;
  for (const c of conteudos) {
    contagem[c.dificuldade] = (contagem[c.dificuldade] || 0) + 1;
    for (const r of c.revisoes || []) {
      total += 1;
      if (r.concluida_em) {
        feitas += 1;
        continue;
      }
      if (r.data_prevista <= hoje) revisoesHoje += 1;
      if (r.data_prevista < hoje) atrasadas += 1;
      if (r.data_prevista > hoje && (!proxima || r.data_prevista < proxima)) proxima = r.data_prevista;
    }
  }
  const predominante = conteudos.length
    ? ['dificil', 'medio', 'facil'].reduce((melhor, d) => (contagem[d] > contagem[melhor] ? d : melhor), 'dificil')
    : null;
  return {
    total_conteudos: conteudos.length,
    revisoes_hoje: revisoesHoje,
    dificuldade_predominante: predominante,

    revisoes_atrasadas: atrasadas,
    revisoes_feitas: feitas,
    revisoes_total: total,
    proxima_revisao: proxima,
  };
}
