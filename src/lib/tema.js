/**
 * Tema claro/escuro da versão web.
 *
 * Como funciona:
 * - Cada cor do app vira uma variável CSS (ex.: var(--rt-w-tinta)). Os
 *   componentes continuam usando `cores.texto`, `web.papel` etc.; na web
 *   esses valores são "var(...)", no celular continuam sendo o hex normal.
 * - Trocar de tema só muda o atributo data-tema do <html>: o navegador
 *   repinta tudo na hora, sem recarregar a página nem re-renderizar o React.
 * - A escolha (sistema, claro ou escuro) fica salva no navegador.
 */
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import { mascote } from '@/lib/mascote';

const WEB = Platform.OS === 'web' && typeof document !== 'undefined';
const CHAVE = 'rt-tema';

const registradas = []; // [{ prefixo, claro, escuro }]
let estilo = null;

/**
 * Cria um conjunto de cores com versão clara e escura.
 * Na web devolve variáveis CSS; fora da web devolve as cores claras.
 */
export function criarCores(prefixo, claro, escuro) {
  if (!WEB) return { ...claro };
  registradas.push({ prefixo, claro, escuro });
  if (estilo) estilo.textContent = gerarCss();
  const saida = {};
  for (const nome of Object.keys(claro)) saida[nome] = `var(--rt-${prefixo}-${nome})`;
  return saida;
}

function bloco(seletor, campo) {
  const linhas = [];
  for (const g of registradas) {
    for (const [nome, valor] of Object.entries(g[campo])) linhas.push(`--rt-${g.prefixo}-${nome}:${valor};`);
  }
  return `${seletor}{${linhas.join('')}}`;
}

function gerarCss() {
  return [
    bloco(':root', 'claro'),
    bloco(':root[data-tema="escuro"]', 'escuro'),
    ':root{color-scheme:light}',
    ':root[data-tema="escuro"]{color-scheme:dark}',
    'html,body{background-color:var(--rt-w-fundo)}',
    // Transição curta só no momento da troca de tema
    'html.rt-trocando *,html.rt-trocando *::before,html.rt-trocando *::after{transition:background-color .28s ease,border-color .28s ease,color .28s ease,fill .28s ease,stroke .28s ease !important}',
    '@media (prefers-reduced-motion: reduce){html.rt-trocando *{transition:none !important}}',
  ].join('\n');
}

// ---------- preferência do usuário ----------
let preferencia = 'sistema';
const ouvintes = new Set();
const consultaEscuro = WEB && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

function lerSalvo() {
  try {
    const v = window.localStorage.getItem(CHAVE);
    return v === 'claro' || v === 'escuro' || v === 'sistema' ? v : 'sistema';
  } catch {
    return 'sistema';
  }
}

function resolver(p = preferencia) {
  if (p === 'sistema') return consultaEscuro?.matches ? 'escuro' : 'claro';
  return p;
}

function aplicar({ animar = false } = {}) {
  if (!WEB) return;
  const raiz = document.documentElement;
  const tema = resolver();
  if (animar) {
    raiz.classList.add('rt-trocando');
    setTimeout(() => raiz.classList.remove('rt-trocando'), 320);
  }
  raiz.dataset.tema = tema;
  let meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.append(meta);
  }
  meta.content = tema === 'escuro' ? '#121026' : '#F3F2F9';
  ouvintes.forEach((f) => f());
}

/** Injeta as variáveis de cor e aplica o tema salvo (chamar uma vez, cedo). */
export function iniciarTema() {
  if (!WEB || estilo) return;
  estilo = document.createElement('style');
  estilo.id = 'rt-tema';
  estilo.textContent = gerarCss();
  document.head.prepend(estilo);
  preferencia = lerSalvo();
  aplicar();
  consultaEscuro?.addEventListener?.('change', () => {
    if (preferencia === 'sistema') aplicar({ animar: true });
  });
}

/** Muda o tema: 'sistema', 'claro' ou 'escuro'. */
export function definirTema(p) {
  preferencia = p;
  try {
    window.localStorage.setItem(CHAVE, p);
  } catch {
    // navegador sem armazenamento: vale só nesta visita
  }
  aplicar({ animar: true });
  const t = resolver();
  if (t === 'escuro') mascote.reagir('piscando', 'Modo escuro ligado. Corujas enxergam muito bem no escuro!');
  else mascote.reagir('feliz', 'Tema claro de volta. Bom para estudar de dia!');
}

function assinar(f) {
  ouvintes.add(f);
  return () => ouvintes.delete(f);
}
const instantaneo = () => `${preferencia}|${resolver()}`;

/** Hook: { preferencia, tema, definir, alternar, disponivel } */
export function useTema() {
  const valor = useSyncExternalStore(assinar, instantaneo, () => 'sistema|claro');
  const [pref, tema] = valor.split('|');
  return {
    disponivel: WEB,
    preferencia: pref,
    tema,
    escuro: tema === 'escuro',
    definir: definirTema,
    alternar: () => definirTema(tema === 'escuro' ? 'claro' : 'escuro'),
  };
}
