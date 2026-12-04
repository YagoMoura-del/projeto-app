/** Testes das funções novas do design v2 (lista de matérias, nível/XP, conquistas, histórico). */
import { resumirMateria } from '@/lib/revisao';
import { calcularConquistas, calcularMetricas, calcularNivel } from '@/lib/metricas';
import { tempoRelativo } from '@/lib/datas';

const HOJE = '2026-11-26';

describe('resumirMateria — "6 tópicos • 1 revisão hoje" + selo de dificuldade', () => {
  const rev = (data, feita = false) => ({ data_prevista: data, concluida_em: feita ? '2026-11-20T10:00:00Z' : null });
  test('conta tópicos e revisões pendentes até hoje (inclui atrasadas)', () => {
    const r = resumirMateria(
      [
        { dificuldade: 'facil', revisoes: [rev('2026-11-25'), rev('2026-11-26'), rev('2026-12-20')] },
        { dificuldade: 'facil', revisoes: [rev('2026-11-20', true), rev('2026-12-01')] },
        { dificuldade: 'dificil', revisoes: [] },
      ],
      HOJE
    );
    expect(r).toEqual({
      total_conteudos: 3,
      revisoes_hoje: 2,
      dificuldade_predominante: 'facil',
      revisoes_atrasadas: 1,
      revisoes_feitas: 1,
      revisoes_total: 5,
      proxima_revisao: '2026-12-01',
    });
  });
  test('empate de dificuldade fica com a mais difícil; matéria vazia não tem selo', () => {
    expect(resumirMateria([{ dificuldade: 'facil' }, { dificuldade: 'dificil' }], HOJE).dificuldade_predominante).toBe('dificil');
    expect(resumirMateria([], HOJE).dificuldade_predominante).toBeNull();
  });
});

describe('nível, XP e conquistas', () => {
  test('revisão = 20 XP, minuto de foco = 2 XP, 250 XP por nível', () => {
    expect(calcularNivel(18, 425)).toEqual({ xp: 1210, nivel: 5, progressoNivel: 210 / 250 });
    expect(calcularNivel(0, 0)).toEqual({ xp: 0, nivel: 1, progressoNivel: 0 });
  });
  test('conquistas desbloqueiam pelos números reais', () => {
    const c = calcularConquistas({ concluidas: 10, minutosTotal: 120, diasSeguidos: 3, totalConteudos: 2 });
    const ok = Object.fromEntries(c.map((x) => [x.id, x.ok]));
    expect(ok).toEqual({ primeira: true, dez: true, sequencia: true, biblioteca: false, foco: false, coroa: false });
  });
});

describe('progresso: períodos, comparação semanal e retenção', () => {
  const local = (d, h = 12) => new Date(2026, 10, d, h).toISOString();
  const m = calcularMetricas({
    materias: [{ id: 'bd', nome: 'BD', cor_hex: '#000000' }],
    conteudos: [{ id: 'c1', materia_id: 'bd', dificuldade: 'medio' }],
    revisoes: [
      { id: 'r1', conteudo_id: 'c1', data_prevista: '2026-11-20', concluida_em: local(20) }, // no prazo
      { id: 'r2', conteudo_id: 'c1', data_prevista: '2026-11-22', concluida_em: local(25) }, // atrasada
      { id: 'r3', conteudo_id: 'c1', data_prevista: '2026-11-24', concluida_em: null }, // vencida, pendente
      { id: 'r4', conteudo_id: 'c1', data_prevista: '2026-12-20', concluida_em: null }, // futura (não conta)
    ],
    sessoes: [
      { id: 's1', minutos_focados: 50, concluida_em: local(24), conteudo: { materia_id: 'bd' } }, // esta semana
      { id: 's2', minutos_focados: 25, concluida_em: local(17), conteudo: { materia_id: 'bd' } }, // semana passada
      { id: 's3', minutos_focados: 25, concluida_em: local(26), conteudo: { materia_id: 'bd' } }, // hoje
    ],
    hoje: HOJE,
    segundaISO: '2026-11-23',
    periodoDias: 7,
  });
  test('retenção = revisões no prazo / revisões vencidas', () => {
    expect(m.retencao).toBe(33);
    expect(m.retencaoPorMateria[0]).toMatchObject({ id: 'bd', percentual: 33, total: 3 });
  });
  test('foco: hoje, semana, variação e últimos 7 dias', () => {
    expect(m.minutosHoje).toBe(25);
    expect(m.minutosSemana).toBe(75);
    expect(m.variacaoFocoSemana).toBe(200);
    expect(m.ultimos7Dias).toEqual([0, 0, 0, 0, 50, 0, 25]);
  });
  test('período de 7 dias conta revisões e minutos', () => {
    expect(m.periodo).toEqual({ dias: 7, revisoes: 2, minutos: 75 });
    expect(m.revisoesSemana).toBe(1);
  });
});

test('tempo relativo do histórico', () => {
  const agora = new Date('2026-11-26T15:00:00Z');
  expect(tempoRelativo('2026-11-26T14:59:30Z', agora)).toBe('agora mesmo');
  expect(tempoRelativo('2026-11-26T14:40:00Z', agora)).toBe('20 min atrás');
  expect(tempoRelativo('2026-11-26T13:00:00Z', agora)).toBe('2h atrás');
  expect(tempoRelativo('2026-11-25T15:00:00Z', agora)).toBe('1 dia atrás');
});
