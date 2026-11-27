/**
 * Testes do Motor de Revisão Espaçada (RF05, RF06, RN04, RN05, RN06).
 * Rode com: npm test
 */
import { gerarAgenda, rotuloRevisao, separarPainel, statusDaRevisao, validarDataEstudo } from '@/lib/revisao';

const HOJE = '2026-11-26';

describe('RN05 — agendamento +1, +7 e +30 dias corridos da data de estudo', () => {
  test('gera exatamente 3 revisões com os intervalos corretos', () => {
    expect(gerarAgenda('2026-11-26')).toEqual([
      { numero: 1, intervalo_dias: 1, data_prevista: '2026-11-27' },
      { numero: 2, intervalo_dias: 7, data_prevista: '2026-12-03' },
      { numero: 3, intervalo_dias: 30, data_prevista: '2026-12-26' },
    ]);
  });

  test('conta a partir da data do estudo, não da data do cadastro', () => {
    expect(gerarAgenda('2026-11-10').map((r) => r.data_prevista)).toEqual(['2026-11-11', '2026-11-17', '2026-12-10']);
  });

  test('vira mês, ano e respeita ano bissexto', () => {
    expect(gerarAgenda('2026-12-31').map((r) => r.data_prevista)).toEqual(['2027-01-01', '2027-01-07', '2027-01-30']);
    expect(gerarAgenda('2028-02-28')[0].data_prevista).toBe('2028-02-29');
    expect(gerarAgenda('2027-02-28')[0].data_prevista).toBe('2027-03-01');
  });

  test('não sofre com horário de verão / fuso (100% de precisão)', () => {
    // Percorre um ano inteiro conferindo a diferença exata em dias
    let d = new Date(2026, 0, 1);
    for (let i = 0; i < 366; i++) {
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const agenda = gerarAgenda(iso);
      const ms = (a) => Date.UTC(...a.split('-').map((n, k) => (k === 1 ? n - 1 : +n)));
      expect(agenda.map((r) => (ms(r.data_prevista) - ms(iso)) / 86400000)).toEqual([1, 7, 30]);
      d.setDate(d.getDate() + 1);
    }
  });

  test('rótulo exibido ao aluno', () => {
    expect(rotuloRevisao({ numero: 1, intervalo_dias: 1 })).toBe('1ª revisão · +1 dia');
    expect(rotuloRevisao({ numero: 3, intervalo_dias: 30 })).toBe('3ª revisão · +30 dias');
  });
});

describe('RN04 — data de estudo obrigatória e válida', () => {
  test('aceita hoje e datas passadas', () => {
    expect(validarDataEstudo(HOJE, HOJE)).toBeNull();
    expect(validarDataEstudo('2026-10-01', HOJE)).toBeNull();
  });
  test('recusa vazio, futuro e datas muito antigas', () => {
    expect(validarDataEstudo(null, HOJE)).toMatch(/Informe/);
    expect(validarDataEstudo('2026-11-27', HOJE)).toMatch(/futuro/);
    expect(validarDataEstudo('2024-01-01', HOJE)).toMatch(/12 meses/);
  });
});

describe('RF06 — painel separado em atrasadas, hoje e futuras', () => {
  const rev = (id, data, extra = {}) => ({ id, data_prevista: data, concluida_em: null, ...extra });

  test('status de cada revisão', () => {
    expect(statusDaRevisao(rev('a', '2026-11-20'), HOJE)).toBe('atrasada');
    expect(statusDaRevisao(rev('b', HOJE), HOJE)).toBe('hoje');
    expect(statusDaRevisao(rev('c', '2026-12-01'), HOJE)).toBe('futura');
    expect(statusDaRevisao(rev('d', '2026-11-20', { concluida_em: '2026-11-21T10:00:00Z' }), HOJE)).toBe('concluida');
  });

  test('separa as listas e RN06: concluídas saem do painel', () => {
    const painel = separarPainel(
      [
        rev('futura', '2026-11-30'),
        rev('hoje', HOJE),
        rev('atrasada', '2026-11-25'),
        rev('feita', '2026-11-25', { concluida_em: '2026-11-25T12:00:00Z' }),
      ],
      HOJE
    );
    expect(painel.atrasadas.map((r) => r.id)).toEqual(['atrasada']);
    expect(painel.hoje.map((r) => r.id)).toEqual(['hoje']);
    expect(painel.futuras.map((r) => r.id)).toEqual(['futura']);
  });

  test('atrasadas mais antigas primeiro; no mesmo dia, difíceis primeiro', () => {
    const painel = separarPainel(
      [
        rev('facil', HOJE, { conteudo: { dificuldade: 'facil' } }),
        rev('dificil', HOJE, { conteudo: { dificuldade: 'dificil' } }),
        rev('ontem', '2026-11-25'),
        rev('semana', '2026-11-19'),
      ],
      HOJE
    );
    expect(painel.hoje.map((r) => r.id)).toEqual(['dificil', 'facil']);
    expect(painel.atrasadas.map((r) => r.id)).toEqual(['semana', 'ontem']);
  });
});
