/**
 * Layout raiz: provedores globais.
 * A proteção de rotas fica nos layouts dos grupos:
 * - (app)/_layout  → sem sessão, redireciona para /login
 * - (auth)/_layout → com sessão, redireciona para / (Hoje)
 */
import { useEffect } from 'react';
import { router, Stack } from 'expo-router';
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
