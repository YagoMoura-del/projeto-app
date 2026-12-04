/**
 * Barra de navegação responsiva (usada como `tabBar` das abas):
 * - Desktop (≥ 900 px): menu lateral roxo com logo, itens e "Sair".
 * - Celular: barra inferior branca com 5 abas.
 */
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import Logo from '@/components/Logo';
import { useAuth } from '@/contexts/AuthContext';
import { usePomodoro } from '@/contexts/PomodoroContext';
import { confirmar } from '@/lib/confirmar';
import { cores, espaco, raio } from '@/theme';

/** Rótulo e ícone de cada rota, no celular e no desktop. */
export const ITENS = {
  index: { celular: 'Início', desktop: 'Visão geral', icone: 'home' },
  materias: { celular: 'Matérias', desktop: 'Matérias', icone: 'book' },
  pomodoro: { celular: 'Pomodoro', desktop: 'Pomodoro', icone: 'timer' },
  progresso: { celular: 'Progresso', desktop: 'Progresso', icone: 'stats-chart' },
  perfil: { celular: 'Perfil', desktop: 'Configurações', icone: 'person', iconeDesktop: 'settings' },
};

/** A aba "Matérias" fica destacada também dentro das telas de matéria. */
function estaAtivo(state, indice) {
  const atual = state.routes[state.index]?.name || '';
  const nome = state.routes[indice].name;
  return state.index === indice || (nome === 'materias' && atual.startsWith('materia/'));
}

/**
 * O expo-router (SDK 58) entrega `emitter` + `navigateToTab` à barra
 * personalizada; versões anteriores entregavam `navigation`. Suportamos ambos.
 */
function useNavegar({ state, emitter, navigateToTab, navigation }) {
  return (rota, indice) => {
    const evento = (emitter || navigation)?.emit({ type: 'tabPress', target: rota.key, canPreventDefault: true });
    const atual = state.routes[state.index]?.name || '';
    const jaEsta = state.index === indice && !atual.startsWith('materia/');
    if (jaEsta || evento?.defaultPrevented) return;
    if (navigateToTab) navigateToTab(rota.key);
    else navigation?.navigate(rota.name);
  };
}

function MenuLateral(props) {
  const { state } = props;
  const navegar = useNavegar(props);
  const { sair } = useAuth();
  const { status } = usePomodoro();

  async function aoSair() {
    const ok = await confirmar({
      titulo: 'Sair da conta?',
      mensagem: 'Seus dados continuam salvos na nuvem. Você poderá entrar novamente com e-mail e senha.',
      textoConfirmar: 'Sair',
      destrutivo: true,
    });
    if (ok) await sair();
  }

  return (
    <View style={styles.lateral} accessibilityRole="navigation">
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          <LinearGradient id="menu" x1="0" y1="0" x2="0.4" y2="1">
            <Stop offset="0" stopColor="#3A2A9E" />
            <Stop offset="1" stopColor="#24186C" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#menu)" />
      </Svg>
      <View style={styles.lateralLogo}>
        <Logo variante="vertical" tamanho={54} claro tamanhoTexto={22} />
      </View>
      <View style={{ gap: 6, flex: 1 }}>
        {state.routes.map((rota, indice) => {
          const item = ITENS[rota.name];
          if (!item) return null;
          const ativo = estaAtivo(state, indice);
          const icone = item.iconeDesktop || item.icone;
          return (
            <Pressable
              key={rota.key}
              onPress={() => navegar(rota, indice)}
              accessibilityRole="link"
              accessibilityLabel={item.desktop}
              accessibilityState={{ selected: ativo }}
              style={({ hovered }) => [styles.lateralItem, ativo && styles.lateralItemAtivo, hovered && !ativo && { backgroundColor: 'rgba(255,255,255,0.07)' }]}
            >
              <Ionicons name={ativo ? icone : `${icone}-outline`} size={20} color={cores.branco} />
              <Text style={[styles.lateralTexto, ativo && { fontWeight: '800' }]}>{item.desktop}</Text>
              {rota.name === 'pomodoro' && status === 'rodando' ? <View style={styles.bolinhaAtiva} /> : null}
            </Pressable>
          );
        })}
      </View>
      <Pressable
        onPress={aoSair}
        accessibilityRole="button"
        accessibilityLabel="Sair da conta"
        style={({ hovered }) => [styles.lateralItem, hovered && { backgroundColor: 'rgba(255,255,255,0.07)' }]}
      >
        <Ionicons name="log-out-outline" size={20} color={cores.branco} />
        <Text style={styles.lateralTexto}>Sair</Text>
      </Pressable>
    </View>
  );
}

function BarraInferior(props) {
  const { state } = props;
  const navegar = useNavegar(props);
  const insets = useSafeAreaInsets();
  const { status } = usePomodoro();
  return (
    <View style={[styles.inferior, { paddingBottom: Math.max(insets.bottom, 10) }]} accessibilityRole="tablist">
      {state.routes.map((rota, indice) => {
        const item = ITENS[rota.name];
        if (!item) return null;
        const ativo = estaAtivo(state, indice);
        return (
          <Pressable
            key={rota.key}
            onPress={() => navegar(rota, indice)}
            accessibilityRole="tab"
            accessibilityState={{ selected: ativo }}
            accessibilityLabel={item.celular}
            style={styles.inferiorItem}
          >
            <View>
              <Ionicons name={ativo ? item.icone : `${item.icone}-outline`} size={24} color={ativo ? cores.primaria : cores.textoSecundario} />
              {rota.name === 'pomodoro' && status === 'rodando' ? <View style={[styles.bolinhaAtiva, styles.bolinhaIcone]} /> : null}
            </View>
            <Text style={[styles.inferiorTexto, ativo && { color: cores.primaria, fontWeight: '800' }]} numberOfLines={1}>
              {item.celular}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function Navegacao(props) {
  return props.desktop ? <MenuLateral {...props} /> : <BarraInferior {...props} />;
}

const styles = StyleSheet.create({
  lateral: { width: 240, paddingHorizontal: espaco.lg, paddingTop: espaco.xxl, paddingBottom: espaco.xl, overflow: 'hidden' },
  lateralLogo: { alignItems: 'center', marginBottom: espaco.xxl + 8 },
  lateralItem: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, paddingVertical: 12, paddingHorizontal: espaco.lg, borderRadius: raio.md },
  lateralItemAtivo: { backgroundColor: cores.menuAtivo },
  lateralTexto: { color: cores.branco, fontSize: 15, fontWeight: '600', flex: 1 },
  bolinhaAtiva: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF6B8A' },
  bolinhaIcone: { position: 'absolute', top: -2, right: -4 },
  inferior: {
    flexDirection: 'row',
    backgroundColor: cores.superficie,
    paddingTop: 10,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    shadowColor: '#3B2BB3',
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
  },
  inferiorItem: { flex: 1, alignItems: 'center', gap: 3 },
  inferiorTexto: { fontSize: 12, fontWeight: '600', color: cores.textoSecundario },
});
