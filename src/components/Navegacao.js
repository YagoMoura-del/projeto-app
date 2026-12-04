/**
 * Barra de navegação responsiva (usada como `tabBar` das abas):
 * - Desktop (≥ 900 px): menu lateral roxo com logo, itens e "Sair".
 * - Celular: barra inferior branca com 5 abas.
 */
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Logo from '@/components/Logo';
import { web } from '@/components/web/base';
import { useAuth } from '@/contexts/AuthContext';
import { usePomodoro } from '@/contexts/PomodoroContext';
import { confirmar } from '@/lib/confirmar';
import { useTema } from '@/lib/tema';
import { cores } from '@/theme';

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
  const { sair, nome, usuario } = useAuth();
  const { status } = usePomodoro();
  const tema = useTema();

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
      <View style={styles.lateralLogo}>
        <Logo variante="horizontal" tamanho={30} claro tamanhoTexto={19} />
      </View>
      <View style={{ gap: 2, flex: 1 }}>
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
              <Ionicons name={ativo ? icone : `${icone}-outline`} size={19} color={ativo ? web.menuAtivoTexto : 'rgba(255,255,255,0.78)'} />
              <Text style={[styles.lateralTexto, ativo && { color: web.menuAtivoTexto, fontWeight: '700' }]}>{item.desktop}</Text>
              {rota.name === 'pomodoro' && status === 'rodando' ? <View style={styles.bolinhaAtiva} dataSet={{ anim: 'pulso' }} /> : null}
            </Pressable>
          );
        })}
      </View>
      <View style={styles.lateralUsuario}>
        <View style={styles.lateralAvatar}>
          <Text style={styles.lateralAvatarTexto}>{(nome.trim().charAt(0) || '?').toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.lateralNome} numberOfLines={1}>{nome}</Text>
          <Text style={styles.lateralEmail} numberOfLines={1}>{usuario?.email}</Text>
        </View>
        <Pressable
          onPress={tema.alternar}
          accessibilityRole="button"
          accessibilityLabel={tema.escuro ? 'Usar tema claro' : 'Usar tema escuro'}
          style={({ hovered }) => [styles.lateralSair, hovered && { backgroundColor: 'rgba(255,255,255,0.1)' }]}
        >
          <Ionicons name={tema.escuro ? 'sunny-outline' : 'moon-outline'} size={18} color="rgba(255,255,255,0.8)" />
        </Pressable>
        <Pressable
          onPress={aoSair}
          accessibilityRole="button"
          accessibilityLabel="Sair da conta"
          style={({ hovered }) => [styles.lateralSair, hovered && { backgroundColor: 'rgba(255,255,255,0.1)' }]}
        >
          <Ionicons name="log-out-outline" size={19} color="rgba(255,255,255,0.8)" />
        </Pressable>
      </View>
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
  lateral: { width: 248, backgroundColor: web.menu, borderRightWidth: 1, borderRightColor: web.menuBorda, paddingHorizontal: 14, paddingTop: 26, paddingBottom: 16 },
  lateralLogo: { paddingHorizontal: 10, marginBottom: 34 },
  lateralItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, paddingHorizontal: 12, borderRadius: 10 },
  lateralItemAtivo: { backgroundColor: web.menuAtivo },
  lateralTexto: { color: 'rgba(255,255,255,0.86)', fontSize: 15, fontWeight: '600', flex: 1 },
  lateralUsuario: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 14, paddingHorizontal: 4, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.12)' },
  lateralAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#5B4BD6', alignItems: 'center', justifyContent: 'center' },
  lateralAvatarTexto: { color: '#fff', fontWeight: '800', fontSize: 15 },
  lateralNome: { color: '#fff', fontWeight: '700', fontSize: 14 },
  lateralEmail: { color: 'rgba(255,255,255,0.6)', fontSize: 12 },
  lateralSair: { padding: 8, borderRadius: 8 },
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
