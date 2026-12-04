/** Testes de datas, métricas do dashboard (RF09, RF10) e mensagens de erro (RNF07). */
import {
  deDataBR,
  descreverRevisao,
  diferencaEmDias,
  formatarCronometro,
  formatarMinutos,
  hojeISO,
  inicioDaSemana,
  mascararDataBR,
  paraDataBR,
  paraDataISO,
} from '@/lib/datas';
import { calcularMetricas, calcularSequencia } from '@/lib/metricas';
import { mensagemDeErro } from '@/lib/erros';

describe('datas', () => {
  test('hojeISO usa o fuso local (não converte para UTC)', () => {
    expect(hojeISO(new Date(2026, 10, 26, 23, 30))).toBe('2026-11-26');
  });

  test('diferença em dias e descrição relativa', () => {
    expect(diferencaEmDias('2026-11-26', '2026-12-03')).toBe(7);
    expect(descreverRevisao('2026-11-26', '2026-11-26')).toBe('Hoje');
    expect(descreverRevisao('2026-11-27', '2026-11-26')).toBe('Amanhã');
    expect(descreverRevisao('2026-11-24', '2026-11-26')).toBe('Atrasada há 2 dias');
  });

  test('formato brasileiro DD/MM/AAAA', () => {
    expect(paraDataBR('2026-11-05')).toBe('05/11/2026');
    expect(deDataBR('05/11/2026')).toBe('2026-11-05');
    expect(deDataBR('31/02/2026')).toBeNull(); // data inexistente
    expect(deDataBR('5/11/26')).toBeNull();
    expect(mascararDataBR('05112026')).toBe('05/11/2026');
    expect(mascararDataBR('0511')).toBe('05/11');
  });

  test('semana começa na segunda-feira', () => {
    expect(paraDataISO(inicioDaSemana(new Date(2026, 10, 26)))).toBe('2026-11-23');
    expect(paraDataISO(inicioDaSemana(new Date(2026, 10, 29)))).toBe('2026-11-23');
  });

  test('formatação de tempo', () => {
    expect(formatarMinutos(25)).toBe('25 min');
    expect(formatarMinutos(90)).toBe('1h 30min');
    expect(formatarCronometro(25 * 60 * 1000)).toBe('25:00');
    expect(formatarCronometro(59_001)).toBe('01:00');
  });
});

describe('RF10 — métricas, progresso e histórico', () => {
  const local = (d, h = 12) => new Date(2026, 10, d, h).toISOString();
  const materias = [
    { id: 'bd', nome: 'Banco de Dados', cor_hex: '#4F46E5' },
    { id: 'mat', nome: 'Matemática', cor_hex: '#EA580C' },
  ];
  const conteudos = [
    { id: 'c1', materia_id: 'bd', dificuldade: 'dificil' },
    { id: 'c2', materia_id: 'mat', dificuldade: 'facil' },
  ];
  const revisoes = [
    { id: 'r1', conteudo_id: 'c1', data_prevista: '2026-11-20', concluida_em: local(20) }, // feita no prazo
    { id: 'r2', conteudo_id: 'c1', data_prevista: '2026-11-24', concluida_em: null }, // atrasada
    { id: 'r3', conteudo_id: 'c1', data_prevista: '2026-12-20', concluida_em: null }, // futura
    { id: 'r4', conteudo_id: 'c2', data_prevista: '2026-11-26', concluida_em: null }, // hoje
    { id: 'r5', conteudo_id: 'c2', data_prevista: '2026-11-25', concluida_em: local(26) }, // feita com atraso
    { id: 'r6', conteudo_id: 'c2', data_prevista: '2026-12-25', concluida_em: null }, // futura
  ];
  const sessoes = [
    { id: 's1', minutos_focados: 50, concluida_em: local(26, 15), conteudo: { materia_id: 'mat', titulo: 'Funções' } },
    { id: 's2', minutos_focados: 25, concluida_em: local(25, 10), conteudo: { materia_id: 'bd', titulo: 'Normalização' } },
    { id: 's3', minutos_focados: 25, concluida_em: local(16, 10), conteudo: { materia_id: 'bd', titulo: 'Normalização' } }, // semana passada
  ];
  const historicoRevisoes = [
    { id: 'r5', numero: 2, data_prevista: '2026-11-25', concluida_em: local(26), conteudo: { titulo: 'Funções' } },
    { id: 'r1', numero: 1, data_prevista: '2026-11-20', concluida_em: local(20), conteudo: { titulo: 'Normalização' } },
  ];
  const m = calcularMetricas({ materias, conteudos, revisoes, sessoes, historicoRevisoes, hoje: '2026-11-26', segundaISO: '2026-11-23' });

  test('contagem de revisões e taxa de revisões em dia', () => {
    expect(m.revisoes).toEqual({ concluidas: 2, atrasadas: 1, hoje: 1, futuras: 2, total: 6, taxaConclusao: 50 });
  });

  test('RN07/RF09: tempo líquido semanal e total', () => {
    expect(m.minutosSemana).toBe(75);
    expect(m.minutosTotal).toBe(100);
    expect(m.porDia.map((d) => d.minutos)).toEqual([0, 0, 25, 50, 0, 0, 0]);
  });

  test('progresso por matéria e matérias críticas', () => {
    const bd = m.porMateria.find((x) => x.id === 'bd');
    expect(bd).toMatchObject({ conteudos: 1, dificeis: 1, revisoesTotal: 3, revisoesConcluidas: 1, atrasadas: 1, percentual: 33, minutosTotal: 50 });
    expect(m.criticas[0].id).toBe('bd');
    expect(m.porDificuldade).toEqual({ facil: 1, medio: 0, dificil: 1 });
  });

  test('histórico ordenado do mais recente e marca revisão feita com atraso', () => {
    expect(m.historico[0].tipo).toBe('foco');
    const atrasada = m.historico.find((h) => h.id === 'r-r5');
    expect(atrasada.noPrazo).toBe(false);
    expect(m.historico.find((h) => h.id === 'r-r1').noPrazo).toBe(true);
  });

  test('sequência de dias estudando (constância)', () => {
    expect(m.diasSeguidos).toBe(2); // 25 e 26/11
    expect(calcularSequencia(['2026-11-24', '2026-11-25'], '2026-11-26')).toBe(2); // conta até ontem
    expect(calcularSequencia(['2026-11-20'], '2026-11-26')).toBe(0);
  });
});

describe('RNF07 — mensagens de erro amigáveis', () => {
  test('traduz erros comuns', () => {
    expect(mensagemDeErro({ message: 'Invalid login credentials' })).toMatch(/^E-mail ou senha incorretos\..*\(código AUTH-01\)$/);
    expect(mensagemDeErro({ message: 'User already registered' })).toMatch(/já tem conta/);
    expect(mensagemDeErro(new TypeError('Failed to fetch'))).toMatch(/sem internet/);
    expect(mensagemDeErro({ message: 'A data de estudo não pode estar no futuro' })).toMatch(/futuro/);
    expect(mensagemDeErro({ message: 'xyz' })).toMatch(/^Algo deu errado\..*\(código ERR-00\)$/);
  });
});

describe('Agenda de revisões (Visão geral desktop)', () => {
  const { calcularAgenda, focoPorDia } = require('@/lib/metricas');
  const materias = [{ id: 'm1', cor_hex: '#FF0000' }];
  const conteudos = [{ id: 'c1', materia_id: 'm1' }];
  const revisoes = [
    { id: 'a', conteudo_id: 'c1', data_prevista: '2026-12-02', concluida_em: null },
    { id: 'b', conteudo_id: 'c1', data_prevista: '2026-12-02', concluida_em: '2026-12-02T10:00:00Z' },
    { id: 'c', conteudo_id: 'c1', data_prevista: '2026-12-04', concluida_em: null },
    { id: 'd', conteudo_id: 'c1', data_prevista: '2026-12-20', concluida_em: null },
  ];
  test('14 dias, de 3 dias atrás até 10 à frente, com status de cada revisão', () => {
    const ag = calcularAgenda({ revisoes, conteudos, materias, hoje: '2026-12-04' });
    expect(ag).toHaveLength(14);
    expect(ag[0].data).toBe('2026-12-01');
    expect(ag[3]).toMatchObject({ data: '2026-12-04', relativo: 0, pendentes: 1 });
    expect(ag[1]).toMatchObject({ data: '2026-12-02', atrasadas: 1, feitas: 1, pendentes: 1 });
    expect(ag[1].itens[0].cor).toBe('#FF0000');
    expect(ag.some((d) => d.data === '2026-12-20')).toBe(false); // fora da janela
  });
  test('foco por dia soma as sessões de cada dia', () => {
    const r = focoPorDia([{ minutos_focados: 25, concluida_em: '2026-12-04T15:00:00' }, { minutos_focados: 5, concluida_em: '2026-12-04T16:00:00' }], '2026-12-04', 3);
    expect(r.map((x) => x.minutos)).toEqual([0, 0, 30]);
  });
});
