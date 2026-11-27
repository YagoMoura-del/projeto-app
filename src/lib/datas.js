/**
 * Utilitários de data.
 *
 * As revisões são agendadas por DIA (coluna `date` no Postgres), então
 * trabalhamos sempre com strings "AAAA-MM-DD" no fuso local do aluno.
 * Isso evita o bug clássico de `toISOString()`, que converte para UTC e
 * pode "pular" um dia à noite no Brasil (UTC-3).
 */

const pad = (n) => String(n).padStart(2, '0');

/** Converte um Date para "AAAA-MM-DD" no fuso local. */
export function paraDataISO(data) {
  return `${data.getFullYear()}-${pad(data.getMonth() + 1)}-${pad(data.getDate())}`;
}

/** Converte "AAAA-MM-DD" para um Date local (meia-noite). */
export function deDataISO(texto) {
  const [ano, mes, dia] = texto.split('-').map(Number);
  return new Date(ano, mes - 1, dia);
}

/** Data de hoje em "AAAA-MM-DD". Aceita `agora` para facilitar testes. */
export function hojeISO(agora = new Date()) {
  return paraDataISO(agora);
}

/** Soma (ou subtrai) dias a uma data "AAAA-MM-DD". */
export function somarDias(dataISO, dias) {
  const d = deDataISO(dataISO);
  d.setDate(d.getDate() + dias);
  return paraDataISO(d);
}

/** Diferença em dias inteiros entre duas datas "AAAA-MM-DD" (b - a). */
export function diferencaEmDias(aISO, bISO) {
  const UM_DIA = 24 * 60 * 60 * 1000;
  // Date.UTC ignora horário de verão, deixando a conta exata.
  const [a1, a2, a3] = aISO.split('-').map(Number);
  const [b1, b2, b3] = bISO.split('-').map(Number);
  return Math.round((Date.UTC(b1, b2 - 1, b3) - Date.UTC(a1, a2 - 1, a3)) / UM_DIA);
}

/** Segunda-feira 00:00 (local) da semana de `agora`. */
export function inicioDaSemana(agora = new Date()) {
  const d = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
  const diaSemana = (d.getDay() + 6) % 7; // 0 = segunda ... 6 = domingo
  d.setDate(d.getDate() - diaSemana);
  return d;
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** "2026-11-26" → "26 nov" */
export function formatarDataCurta(dataISO) {
  const d = deDataISO(dataISO);
  return `${d.getDate()} ${MESES[d.getMonth()]}`;
}

/**
 * Descreve a data da próxima revisão em relação a hoje:
 * "Hoje", "Amanhã", "Em 7 dias", "Atrasada há 2 dias".
 */
export function descreverRevisao(dataISO, hoje = hojeISO()) {
  const dias = diferencaEmDias(hoje, dataISO);
  if (dias === 0) return 'Hoje';
  if (dias === 1) return 'Amanhã';
  if (dias > 1) return `Em ${dias} dias`;
  if (dias === -1) return 'Atrasada há 1 dia';
  return `Atrasada há ${Math.abs(dias)} dias`;
}

/** 90 → "1h 30min"; 25 → "25 min" */
export function formatarMinutos(minutos) {
  const total = Math.max(0, Math.round(minutos || 0));
  if (total < 60) return `${total} min`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}min`;
}

/** 1499000 ms → "24:59" */
export function formatarCronometro(ms) {
  const totalSeg = Math.max(0, Math.ceil(ms / 1000));
  return `${pad(Math.floor(totalSeg / 60))}:${pad(totalSeg % 60)}`;
}

/** "2026-11-26" → "26/11/2026" */
export function paraDataBR(dataISO) {
  if (!dataISO) return '';
  const [a, m, d] = dataISO.split('-');
  return `${d}/${m}/${a}`;
}

/** "26/11/2026" → "2026-11-26" (ou null se a data não existir no calendário) */
export function deDataBR(texto) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec((texto || '').trim());
  if (!m) return null;
  const [, d, mes, a] = m.map(Number);
  const data = new Date(a, mes - 1, d);
  if (data.getFullYear() !== a || data.getMonth() !== mes - 1 || data.getDate() !== d) return null;
  return paraDataISO(data);
}

/** Aplica a máscara DD/MM/AAAA enquanto o usuário digita. */
export function mascararDataBR(texto) {
  const n = (texto || '').replace(/\D/g, '').slice(0, 8);
  if (n.length <= 2) return n;
  if (n.length <= 4) return `${n.slice(0, 2)}/${n.slice(2)}`;
  return `${n.slice(0, 2)}/${n.slice(2, 4)}/${n.slice(4)}`;
}

/** Data/hora ISO → "26 nov, 14:30" no fuso local */
export function formatarDataHora(iso) {
  const d = new Date(iso);
  return `${d.getDate()} ${MESES[d.getMonth()]}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** "2h atrás", "1 dia atrás", "agora mesmo" (para o histórico). */
export function tempoRelativo(iso, agora = new Date()) {
  const seg = Math.max(0, Math.round((agora - new Date(iso)) / 1000));
  if (seg < 60) return 'agora mesmo';
  const min = Math.round(seg / 60);
  if (min < 60) return `${min} min atrás`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h}h atrás`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d} dia${d > 1 ? 's' : ''} atrás`;
  const meses = Math.round(d / 30);
  return `${meses} ${meses > 1 ? 'meses' : 'mês'} atrás`;
}
