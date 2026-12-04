/**
 * Área logada (rota protegida). Sem sessão → redireciona para a tela de boas-vindas.
 * O Pomodoro vive aqui para continuar contando entre as abas.
 * Aqui também ficam o tutorial da Revi e as reações dela ao Pomodoro.
 */
import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { Redirect, Stack } from 'expo-router';
import Tutorial from '@/components/mascote/Tutorial';
import { useAuth } from '@/contexts/AuthContext';
import { PomodoroProvider, usePomodoro } from '@/contexts/PomodoroContext';
import { PreferenciasProvider } from '@/contexts/PreferenciasContext';
import { mascote } from '@/lib/mascote';
import { cores } from '@/theme';

/** Revi acompanha o cronômetro: séria no foco, sonolenta na pausa. */
function MascotePomodoro() {
  const { status, modo } = usePomodoro();
  const antes = useRef({ status, modo });
  useEffect(() => {
    const anterior = antes.current;
    antes.current = { status, modo };
    const rodando = status === 'rodando';
    if (rodando && modo === 'foco') mascote.definirBase('seria', { quieta: true });
    else if (rodando) mascote.definirBase('entediada');
    else mascote.definirBase('falando');

    if (anterior.status === status) return;
    if (rodando && anterior.status !== 'rodando') {
      if (modo === 'foco') mascote.reagir('seria', anterior.status === 'pausado' ? 'De volta ao foco!' : 'Foco ligado! Eu fico quietinha aqui.', { importante: true, duracao: 3500 });
      else mascote.reagir('entediada', 'Hora da pausa. Descansa os olhos, eu também vou...', { importante: true });
    } else if (status === 'pausado') {
      mascote.reagir('pensativa', 'Pausou? Tudo bem. Continue quando puder.', { importante: true });
    }
  }, [status, modo]);
  return null;
}

export default function AppLayout() {
  const { session } = useAuth();
  if (!session) return <Redirect href="/boas-vindas" />;

  return (
    <PreferenciasProvider>
      <PomodoroProvider>
        <View style={{ flex: 1 }}>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: cores.fundo } }}>
            <Stack.Screen name="(tabs)" />
          </Stack>
          <MascotePomodoro />
          <Tutorial />
        </View>
      </PomodoroProvider>
    </PreferenciasProvider>
  );
}
