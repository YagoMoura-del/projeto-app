import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';
import { configurarServidor } from '@/lib/erros';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabaseConfigurado = Boolean(supabaseUrl && supabaseAnonKey);

export const chegouPorLinkDeRecuperacao =
  Platform.OS === 'web' &&
  typeof window !== 'undefined' &&
  /type=recovery/.test(`${window.location.hash}${window.location.search}`) &&
  !window.location.pathname.startsWith('/redefinir-senha');

configurarServidor({ url: supabaseUrl, chave: supabaseAnonKey });

function fetchComTempo(url, opcoes = {}) {
  if (typeof AbortController === 'undefined' || opcoes.signal) return fetch(url, opcoes);
  const controle = new AbortController();
  const id = setTimeout(() => controle.abort(), 20000);
  return fetch(url, { ...opcoes, signal: controle.signal }).finally(() => clearTimeout(id));
}

export const supabase = supabaseConfigurado
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: Platform.OS === 'web' ? undefined : AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: Platform.OS === 'web',
      },
      global: { fetch: fetchComTempo },
    })
  : null;

if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (estado) => {
    if (estado === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
