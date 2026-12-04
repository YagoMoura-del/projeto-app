/**
 * Abas da área logada. A barra é responsiva (components/Navegacao.js):
 * menu lateral no desktop e barra inferior no celular.
 */
import { Tabs } from 'expo-router';
import Navegacao from '@/components/Navegacao';
import { useDesktop } from '@/components/ui';
import { cores } from '@/theme';
import { web } from '@/components/web/base';

export default function TabsLayout() {
  const desktop = useDesktop();
  return (
    <Tabs
      tabBar={(props) => <Navegacao {...props} desktop={desktop} />}
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        tabBarPosition: desktop ? 'left' : 'bottom',
        sceneStyle: { backgroundColor: desktop ? web.fundo : cores.fundo },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Visão geral' }} />
      <Tabs.Screen name="materias" options={{ title: 'Matérias' }} />
      <Tabs.Screen name="pomodoro" options={{ title: 'Pomodoro' }} />
      <Tabs.Screen name="progresso" options={{ title: 'Progresso' }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil' }} />
      {/* Rotas internas: não aparecem na barra, mas mantêm o menu visível */}
      <Tabs.Screen name="materia/nova" options={{ title: 'Nova matéria' }} />
      <Tabs.Screen name="materia/[id]" options={{ title: 'Matéria' }} />
      <Tabs.Screen name="notificacoes" options={{ title: 'Avisos' }} />
    </Tabs>
  );
}
