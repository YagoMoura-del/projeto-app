/**
 * Cliente Supabase (único para o app inteiro).
 *
 * RNF03: as chaves vêm de variáveis de ambiente com prefixo EXPO_PUBLIC_.
 * Localmente ficam no arquivo .env (fora do Git); na Vercel, em
 * Settings > Environment Variables (ou criadas pela integração Supabase do
 * Marketplace — ver scripts/build-web.sh). Usamos SOMENTE a chave pública
 * (anon/publishable) —
 * a segurança real dos dados é garantida pela RLS no banco.
 */
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';
import { configurarServidor } from '@/lib/erros';

// Aceita a chave "anon" (formato antigo) ou a "publishable" (sb_publishable_...,
// formato novo criado pela integração da Vercel). As duas são públicas.
// Obs.: o Expo só reconhece process.env.EXPO_PUBLIC_* escrito por extenso.
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** Permite mostrar uma tela de diagnóstico em vez de "tela branca". */
export const supabaseConfigurado = Boolean(supabaseUrl && supabaseAnonKey);

/**
 * O link de "Esqueceu sua senha?" chega com "type=recovery" no endereço.
 * Guardamos isso ANTES de o Supabase ler e limpar o endereço, para depois
 * abrir a tela "Criar nova senha" (e não o painel).
 */
export const chegouPorLinkDeRecuperacao =
  Platform.OS === 'web' &&
  typeof window !== 'undefined' &&
  /type=recovery/.test(`${window.location.hash}${window.location.search}`) &&
  !window.location.pathname.startsWith('/redefinir-senha');

// O diagnóstico de conexão (lib/erros.js) precisa saber onde está o servidor.
configurarServidor({ url: supabaseUrl, chave: supabaseAnonKey });

/**
 * fetch com limite de tempo: se o servidor não responder em 20 s, a
 * requisição é cancelada e o app mostra "O servidor demorou demais"
 * (em vez de ficar carregando para sempre).
 */
function fetchComTempo(url, opcoes = {}) {
  if (typeof AbortController === 'undefined' || opcoes.signal) return fetch(url, opcoes);
  const controle = new AbortController();
  const id = setTimeout(() => controle.abort(), 20000);
  return fetch(url, { ...opcoes, signal: controle.signal }).finally(() => clearTimeout(id));
}

export const supabase = supabaseConfigurado
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        // No celular a sessão fica no AsyncStorage; na web, no localStorage.
        storage: Platform.OS === 'web' ? undefined : AsyncStorage,
        autoRefreshToken: true,
        persistSession: true, // RF01: sessão continua após fechar o app
        detectSessionInUrl: Platform.OS === 'web', // link de confirmação de e-mail
      },
      global: { fetch: fetchComTempo },
    })
  : null;

// No celular, só renovamos o token enquanto o app está em primeiro plano
// (recomendação oficial do Supabase para React Native).
if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (estado) => {
    if (estado === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
