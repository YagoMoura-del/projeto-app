/**
 * Área logada (rota protegida). Sem sessão → redireciona para a tela de boas-vindas.
 * O Pomodoro vive aqui para continuar contando entre as abas.
 */
import { Redirect, Stack } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { PomodoroProvider } from '@/contexts/PomodoroContext';
import { PreferenciasProvider } from '@/contexts/PreferenciasContext';
import { cores } from '@/theme';

export default function AppLayout() {
  const { session } = useAuth();
  if (!session) return <Redirect href="/boas-vindas" />;

  return (
    <PreferenciasProvider>
    <PomodoroProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: cores.fundo } }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </PomodoroProvider>
    </PreferenciasProvider>
  );
}
