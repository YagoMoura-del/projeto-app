import { descreverIntervalos, gerarAgenda } from '@/lib/revisao';
import { normalizarRevisoes } from '@/services/materias';

jest.mock('@/lib/supabase', () => ({ supabase: {} }));

describe('revisões escolhidas por matéria', () => {
  test('gerarAgenda usa só os intervalos ligados, numerando em ordem', () => {
    expect(gerarAgenda('2026-12-04', [30, 7])).toEqual([
      { numero: 1, intervalo_dias: 7, data_prevista: '2026-12-11' },
      { numero: 2, intervalo_dias: 30, data_prevista: '2027-01-03' },
    ]);
    expect(gerarAgenda('2026-12-04')).toHaveLength(3);
  });

  test('descreverIntervalos monta o texto em português', () => {
    expect(descreverIntervalos([1, 7, 30])).toBe('1, 7 e 30 dias');
    expect(descreverIntervalos([7])).toBe('7 dias');
    expect(descreverIntervalos([1])).toBe('1 dia');
    expect(descreverIntervalos([1, 30])).toBe('1 e 30 dias');
  });

  test('normalizarRevisoes nunca deixa a matéria sem revisão', () => {
    expect(normalizarRevisoes([30, 1, 1])).toEqual([1, 30]);
    expect(normalizarRevisoes([])).toEqual([1, 7, 30]);
    expect(normalizarRevisoes([2, 99])).toEqual([1, 7, 30]);
  });
});
