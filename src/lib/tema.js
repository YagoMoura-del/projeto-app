import { useSyncExternalStore } from 'react';
import { Appearance, DevSettings, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { mascote } from '@/lib/mascote';

const WEB = Platform.OS === 'web' && typeof document !== 'undefined';
const NATIVO = Platform.OS === 'ios' || Platform.OS === 'android';
const CHAVE = 'rt-tema';
const CHAVE_RECARGA = 'rt-tema-recarga';

const esquemaNativo = NATIVO ? (Appearance.getColorScheme?.() === 'dark' ? 'escuro' : 'claro') : 'claro';

const registradas = [];
let estilo = null;

export function criarCores(prefixo, claro, escuro) {
  if (!WEB) return { ...(esquemaNativo === 'escuro' ? escuro : claro) };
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

    'html.rt-trocando *,html.rt-trocando *::before,html.rt-trocando *::after{transition:background-color .28s ease,border-color .28s ease,color .28s ease,fill .28s ease,stroke .28s ease !important}',
    '@media (prefers-reduced-motion: reduce){html.rt-trocando *{transition:none !important}}',
  ].join('\n');
}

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
  if (NATIVO) return esquemaNativo;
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

function aplicarEsquemaNativo(p) {
  const alvo = p === 'sistema' ? null : p === 'escuro' ? 'dark' : 'light';
  try {
    Appearance.setColorScheme?.(alvo ?? 'unspecified');
  } catch {
    try {
      Appearance.setColorScheme?.(null);
    } catch {
    }
  }
}
function recarregarApp() {
  try {
    DevSettings.reload();
  } catch {
  }
}
let iniciadoNativo = false;
function iniciarTemaNativo() {
  if (iniciadoNativo) return;
  iniciadoNativo = true;
  AsyncStorage.getItem(CHAVE)
    .then((v) => {
      preferencia = v === 'claro' || v === 'escuro' ? v : 'sistema';
      ouvintes.forEach((f) => f());
      if (preferencia === 'sistema') return;
      aplicarEsquemaNativo(preferencia);

      if (preferencia !== esquemaNativo) {
        AsyncStorage.getItem(CHAVE_RECARGA).then((t) => {
          if (Date.now() - Number(t || 0) < 15000) return;
          AsyncStorage.setItem(CHAVE_RECARGA, String(Date.now())).finally(recarregarApp);
        });
      }
    })
    .catch(() => {});

  Appearance.addChangeListener?.(({ colorScheme }) => {
    const novo = colorScheme === 'dark' ? 'escuro' : 'claro';
    if (preferencia === 'sistema' && novo !== esquemaNativo) recarregarApp();
  });
}

export function iniciarTema() {
  if (NATIVO) return iniciarTemaNativo();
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

export function definirTema(p) {
  if (NATIVO) {
    preferencia = p;
    ouvintes.forEach((f) => f());
    AsyncStorage.setItem(CHAVE, p)
      .catch(() => {})
      .finally(() => {
        aplicarEsquemaNativo(p);
        const destino = p === 'sistema' ? (Appearance.getColorScheme?.() === 'dark' ? 'escuro' : 'claro') : p;
        if (destino !== esquemaNativo) setTimeout(recarregarApp, 250);
      });
    return;
  }
  preferencia = p;
  try {
    window.localStorage.setItem(CHAVE, p);
  } catch {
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

export function useTema() {
  const valor = useSyncExternalStore(assinar, instantaneo, () => 'sistema|claro');
  const [pref, tema] = valor.split('|');
  return {
    disponivel: WEB || NATIVO,
    preferencia: pref,
    tema,
    escuro: tema === 'escuro',
    definir: definirTema,
    alternar: () => definirTema(tema === 'escuro' ? 'claro' : 'escuro'),
  };
}
