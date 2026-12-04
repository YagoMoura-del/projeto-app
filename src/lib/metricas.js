/**
 * Cálculo do dashboard e do histórico (RF10) — função pura, sem banco.
 */
import { paraDataISO, somarDias } from './datas';
import { statusDaRevisao } from './revisao';

const DIAS_SEMANA = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const diaLocal = (iso) => paraDataISO(new Date(iso));
const soma = (lista, campo) => lista.reduce((s, x) => s + (x[campo] || 0), 0);

/** Dias seguidos com estudo (revisão concluída ou foco), terminando hoje ou ontem. */
export function calcularSequencia(datasComAtividade, hoje) {
  const dias = new Set(datasComAtividade);
  let cursor = dias.has(hoje) ? hoje : somarDias(hoje, -1);
  let total = 0;
  while (dias.has(cursor)) {
    total += 1;
    cursor = somarDias(cursor, -1);
  }
  return total;
}

/** XP simples: revisões concluídas valem 20 e cada minuto de foco vale 2. */
export const XP_POR_NIVEL = 250;
export function calcularNivel(revisoesConcluidas, minutosFoco) {
  const xp = revisoesConcluidas * 20 + minutosFoco * 2;
  return { xp, nivel: Math.floor(xp / XP_POR_NIVEL) + 1, progressoNivel: (xp % XP_POR_NIVEL) / XP_POR_NIVEL };
}

/** Conquistas desbloqueadas a partir dos números do aluno. */
export function calcularConquistas({ concluidas, minutosTotal, diasSeguidos, totalConteudos }) {
  return [
    { id: 'primeira', icone: 'trophy', cor: '#F5A623', titulo: 'Primeira revisão', descricao: 'Conclua sua primeira revisão.', ok: concluidas >= 1 },
    { id: 'dez', icone: 'star', cor: '#5B4BD6', titulo: 'Dez revisões', descricao: 'Conclua 10 revisões.', ok: concluidas >= 10 },
    { id: 'sequencia', icone: 'flame', cor: '#EF5B5B', titulo: 'Em chamas', descricao: 'Estude 3 dias seguidos.', ok: diasSeguidos >= 3 },
    { id: 'biblioteca', icone: 'library', cor: '#2F80ED', titulo: 'Biblioteca', descricao: 'Registre 5 tópicos.', ok: totalConteudos >= 5 },
    { id: 'foco', icone: 'ribbon', cor: '#E0811A', titulo: 'Mestre do foco', descricao: 'Some 5 horas de foco.', ok: minutosTotal >= 300 },
    { id: 'coroa', icone: 'medal', cor: '#F2B705', titulo: 'Lenda da revisão', descricao: 'Conclua 50 revisões.', ok: concluidas >= 50 },
  ];
}

/**
 * Agenda de revisões dia a dia (usada na Visão geral do desktop).
 * Para cada dia entre `de` e `ate` (inclusive): as revisões previstas,
 * com a cor da matéria e o status (feita, pendente ou atrasada).
 */
export function calcularAgenda({ revisoes, conteudos, materias, hoje, de = -3, ate = 10 }) {
  const corDaMateria = Object.fromEntries(materias.map((m) => [m.id, m.cor_hex]));
  const corDoConteudo = Object.fromEntries(conteudos.map((c) => [c.id, corDaMateria[c.materia_id]]));
  return Array.from({ length: ate - de + 1 }, (_, i) => {
    const data = somarDias(hoje, de + i);
    const itens = revisoes
      .filter((r) => r.data_prevista === data)
      .map((r) => ({
        id: r.id,
        cor: corDoConteudo[r.conteudo_id] || '#3B2BB3',
        status: r.concluida_em ? 'feita' : data < hoje ? 'atrasada' : 'pendente',
      }));
    return {
      data,
      relativo: de + i, // 0 = hoje
      itens,
      pendentes: itens.filter((x) => x.status !== 'feita').length,
      atrasadas: itens.filter((x) => x.status === 'atrasada').length,
      feitas: itens.filter((x) => x.status === 'feita').length,
    };
  });
}

/** Minutos de foco por dia nos últimos `dias` dias (gráfico do Progresso). */
export function focoPorDia(sessoes, hoje, dias) {
  return Array.from({ length: dias }, (_, i) => {
    const data = somarDias(hoje, i - dias + 1);
    return { data, minutos: soma(sessoes.filter((x) => diaLocal(x.concluida_em) === data), 'minutos_focados') };
  });
}

export function calcularMetricas({ materias, conteudos, revisoes, sessoes, historicoRevisoes = [], hoje, segundaISO, periodoDias = 7 }) {
  // ---- Revisões ----
  const status = revisoes.map((r) => ({ ...r, status: statusDaRevisao(r, hoje) }));
  const conta = (s) => status.filter((r) => r.status === s).length;
  const concluidas = conta('concluida');
  const atrasadas = conta('atrasada');
  const doDia = conta('hoje');
  const vencidas = concluidas + atrasadas + doDia; // revisões que já deveriam ter sido feitas
  const taxaConclusao = vencidas ? Math.round((concluidas / vencidas) * 100) : null;

  // ---- Tempo líquido (RN07: só sessões de foco existem na tabela) ----
  const sessoesSemana = sessoes.filter((s) => diaLocal(s.concluida_em) >= segundaISO);
  const porDia = DIAS_SEMANA.map((rotulo, i) => ({ rotulo, data: somarDias(segundaISO, i), minutos: 0 }));
  for (const s of sessoesSemana) {
    const alvo = porDia.find((d) => d.data === diaLocal(s.concluida_em));
    if (alvo) alvo.minutos += s.minutos_focados;
  }

  // ---- Dificuldade (pontos fracos) ----
  const porDificuldade = { facil: 0, medio: 0, dificil: 0 };
  for (const c of conteudos) porDificuldade[c.dificuldade] += 1;

  // ---- Por matéria ----
  const materiaDoConteudo = Object.fromEntries(conteudos.map((c) => [c.id, c.materia_id]));
  const porMateria = materias.map((m) => {
    const cs = conteudos.filter((c) => c.materia_id === m.id);
    const rs = status.filter((r) => materiaDoConteudo[r.conteudo_id] === m.id);
    const feitas = rs.filter((r) => r.status === 'concluida').length;
    const minutos = soma(sessoes.filter((s) => s.conteudo?.materia_id === m.id), 'minutos_focados');
    return {
      ...m,
      conteudos: cs.length,
      dificeis: cs.filter((c) => c.dificuldade === 'dificil').length,
      revisoesTotal: rs.length,
      revisoesConcluidas: feitas,
      atrasadas: rs.filter((r) => r.status === 'atrasada').length,
      percentual: rs.length ? Math.round((feitas / rs.length) * 100) : 0,
      minutosTotal: minutos,
    };
  });

  // Matérias críticas: mais atrasadas e mais conteúdos difíceis primeiro
  const criticas = porMateria
    .filter((m) => m.atrasadas > 0 || m.dificeis > 0)
    .sort((a, b) => b.atrasadas - a.atrasadas || b.dificeis - a.dificeis)
    .slice(0, 3);

  // ---- Histórico (revisões concluídas + sessões de foco) ----
  const historico = [
    ...historicoRevisoes.map((r) => ({
      id: `r-${r.id}`,
      tipo: 'revisao',
      quando: r.concluida_em,
      titulo: r.conteudo?.titulo,
      materia: r.conteudo?.materia,
      detalhe: `${r.numero}ª revisão`,
      noPrazo: diaLocal(r.concluida_em) <= r.data_prevista,
    })),
    ...sessoes.slice(0, 20).map((s) => ({
      id: `s-${s.id}`,
      tipo: 'foco',
      quando: s.concluida_em,
      titulo: s.conteudo?.titulo,
      materia: s.conteudo?.materia,
      detalhe: `${s.minutos_focados} min de foco`,
    })),
  ]
    .sort((a, b) => (a.quando < b.quando ? 1 : -1))
    .slice(0, 20);

  // ---- Retenção: revisões feitas no prazo / revisões que já venceram ----
  const vencidasLista = status.filter((r) => r.data_prevista <= hoje);
  const noPrazo = (r) => r.concluida_em && diaLocal(r.concluida_em) <= r.data_prevista;
  const retencao = vencidasLista.length
    ? Math.round((vencidasLista.filter(noPrazo).length / vencidasLista.length) * 100)
    : null;
  const retencaoPorMateria = materias
    .map((m) => {
      const rs = vencidasLista.filter((r) => materiaDoConteudo[r.conteudo_id] === m.id);
      return { ...m, total: rs.length, percentual: rs.length ? Math.round((rs.filter(noPrazo).length / rs.length) * 100) : null };
    })
    .filter((m) => m.total > 0)
    .sort((a, b) => b.percentual - a.percentual);

  // ---- Períodos (7/30/90 dias), hoje, semana anterior e mês ----
  const inicioPeriodo = somarDias(hoje, -(periodoDias - 1));
  const semanaAnterior = somarDias(segundaISO, -7);
  const inicioMes = `${hoje.slice(0, 7)}-01`;
  const concluidasDesde = (data) => revisoes.filter((r) => r.concluida_em && diaLocal(r.concluida_em) >= data).length;
  const minutosEntre = (de, ate) =>
    soma(sessoes.filter((x) => diaLocal(x.concluida_em) >= de && (!ate || diaLocal(x.concluida_em) < ate)), 'minutos_focados');
  const minutosSemanaAnterior = minutosEntre(semanaAnterior, segundaISO);
  const minutosSemana = soma(sessoesSemana, 'minutos_focados');
  const ultimos7Dias = Array.from({ length: 7 }, (_, i) => {
    const dia = somarDias(hoje, i - 6);
    return soma(sessoes.filter((x) => diaLocal(x.concluida_em) === dia), 'minutos_focados');
  });

  const minutosTotal = soma(sessoes, 'minutos_focados');
  const totalConteudos = conteudos.length;
  const diasComAtividade = [
    ...revisoes.filter((r) => r.concluida_em).map((r) => diaLocal(r.concluida_em)),
    ...sessoes.map((s) => diaLocal(s.concluida_em)),
  ];

  const diasSeguidos = calcularSequencia(diasComAtividade, hoje);

  return {
    revisoes: { concluidas, atrasadas, hoje: doDia, futuras: conta('futura'), total: revisoes.length, taxaConclusao },
    minutosSemana,
    minutosTotal,
    minutosHoje: minutosEntre(hoje),
    minutosSemanaAnterior,
    variacaoFocoSemana: minutosSemanaAnterior ? Math.round(((minutosSemana - minutosSemanaAnterior) / minutosSemanaAnterior) * 100) : null,
    minutosMes: minutosEntre(inicioMes),
    revisoesSemana: concluidasDesde(segundaISO),
    periodo: { dias: periodoDias, revisoes: concluidasDesde(inicioPeriodo), minutos: minutosEntre(inicioPeriodo) },
    ultimos7Dias,
    retencao,
    retencaoPorMateria,
    ...calcularNivel(concluidas, minutosTotal),
    conquistas: calcularConquistas({ concluidas, minutosTotal, diasSeguidos, totalConteudos }),
    sessoesSemana: sessoesSemana.length,
    porDia,
    totalConteudos,
    porDificuldade,
    porMateria,
    criticas,
    historico,
    diasSeguidos,
    agenda: calcularAgenda({ revisoes, conteudos, materias, hoje }),
    focoPorDia: focoPorDia(sessoes, hoje, periodoDias),
  };
}
