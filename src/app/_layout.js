/**
 * Layout raiz: provedores globais.
 * A proteção de rotas fica nos layouts dos grupos:
 * - (app)/_layout  → sem sessão, redireciona para /login
 * - (auth)/_layout → com sessão, redireciona para / (Hoje)
 */
import { useEffect } from 'react';
import { router, Stack, usePathname } from 'expo-router';
import { Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { supabaseConfigurado } from '@/lib/supabase';
import { Carregando } from '@/components/ui';
import ConfiguracaoAusente from '@/components/ConfiguracaoAusente';
import ConfirmacaoHost from '@/components/Confirmacao';
import Mascote from '@/components/mascote/Mascote';
import { carregarFontesWeb } from '@/components/web/base';
import { iniciarTema, useTema } from '@/lib/tema';
import { cores } from '@/theme';

// Fonte dos títulos na versão web (Bricolage Grotesque) e tema claro/escuro
carregarFontesWeb();
iniciarTema();

const TITULOS = [
  [/^\/$/, 'Visão geral'],
  [/^\/materias/, 'Matérias'],
  [/^\/materia\/nova/, 'Nova matéria'],
  [/^\/materia\//, 'Matéria'],
  [/^\/pomodoro/, 'Pomodoro'],
  [/^\/progresso/, 'Progresso'],
  [/^\/perfil/, 'Configurações'],
  [/^\/notificacoes/, 'Avisos'],
  [/^\/login/, 'Entrar'],
  [/^\/cadastro/, 'Criar conta'],
  [/^\/recuperar-senha/, 'Recuperar senha'],
  [/^\/redefinir-senha/, 'Nova senha'],
  [/^\/privacidade/, 'Política de privacidade'],
];

/** Título da aba do navegador de acordo com a tela (ex.: "Matérias · RevisãoTech"). */
let tituloDesejado = null;
let observando = false;
function TituloDaPagina() {
  const caminho = usePathname();
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const achado = TITULOS.find(([re]) => re.test(caminho));
    tituloDesejado = achado ? `${achado[1]} | RevisãoTech` : 'RevisãoTech, revisão espaçada para estudar melhor';
    document.title = tituloDesejado;
    // A navegação das abas reescreve o título logo depois: este observador devolve o nosso
    if (!observando) {
      observando = true;
      new MutationObserver(() => {
        if (tituloDesejado && document.title !== tituloDesejado) document.title = tituloDesejado;
      }).observe(document.head, { subtree: true, childList: true, characterData: true });
    }
  }, [caminho]);
  return null;
}

function Navegacao() {
  const { carregando, recuperandoSenha, concluirRecuperacao } = useAuth();

  // Veio pelo link "Esqueceu sua senha?": abre direto "Criar nova senha".
  useEffect(() => {
    if (!carregando && recuperandoSenha) {
      concluirRecuperacao();
      router.replace('/redefinir-senha');
    }
  }, [carregando, recuperandoSenha, concluirRecuperacao]);

  if (carregando) return <Carregando mensagem="Abrindo o RevisãoTech..." />;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: cores.fundo } }}>
      <Stack.Screen name="(app)" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="privacidade" />
      <Stack.Screen name="redefinir-senha" />
    </Stack>
  );
}

export default function RootLayout() {
  const { escuro } = useTema();
  return (
    <SafeAreaProvider style={{ backgroundColor: cores.fundo }}>
      <StatusBar style={escuro ? 'light' : 'dark'} />
      {supabaseConfigurado ? (
        <ToastProvider>
          <AuthProvider>
            <Navegacao />
            <TituloDaPagina />
            <Mascote />
            <ConfirmacaoHost />
          </AuthProvider>
        </ToastProvider>
      ) : (
        <ConfiguracaoAusente />
      )}
    </SafeAreaProvider>
  );
}
