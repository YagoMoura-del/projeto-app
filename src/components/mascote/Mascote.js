/**
 * A Revi no canto da tela: balão de fala, reações e dicas ao clicar.
 * Fica por cima de todas as telas (menos a abertura e a página inicial).
 */
import { useEffect, useRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Coruja from './Coruja';
import Medalha from '@/components/Medalha';
import { useDesktop } from '@/components/ui';
import { DISPLAY } from '@/components/web/base';
import { useAuth } from '@/contexts/AuthContext';
import { DICAS, FALAS_DAS_TELAS, NOME_MASCOTE, mascote, useMascote } from '@/lib/mascote';
import { cores } from '@/theme';

const ESCONDER_EM = ['/boas-vindas', '/privacidade'];
const INATIVIDADE_MS = 2.5 * 60 * 1000;

export default function Mascote() {
  const m = useMascote();
  const { session } = useAuth();
  const caminho = usePathname();
  const desktop = useDesktop();
  const insets = useSafeAreaInsets();
  const telasVistas = useRef(new Set());
  const proximaDica = useRef(Math.floor(Math.random() * DICAS.length));

  // Primeira visita de cada tela nesta sessão: um comentário da Revi
  useEffect(() => {
    const telaDeEntrada = ['/login', '/cadastro'].includes(caminho);
    if (m.tutorial || (!session && !telaDeEntrada) || (session && telaDeEntrada)) return undefined;
    const fala = FALAS_DAS_TELAS[caminho];
    if (!fala || telasVistas.current.has(caminho)) return undefined;
    telasVistas.current.add(caminho);
    const t = setTimeout(() => mascote.reagir(fala[0], fala[1]), 700);
    return () => clearTimeout(t);
  }, [caminho, session, m.tutorial]);

  // Muito tempo parado na tela: ela fica com sono e chama o usuário
  useEffect(() => {
    if (Platform.OS !== 'web' || !session || typeof document === 'undefined') return undefined;
    let t;
    let cochilou = false;
    const reiniciar = () => {
      clearTimeout(t);
      if (cochilou) {
        cochilou = false;
        mascote.reagir('piscando', 'Opa, voltou! Eu estava só descansando os olhos.');
      }
      t = setTimeout(() => {
        cochilou = true;
        mascote.reagir('entediada', 'Ainda está por aí? Que tal um foco de 25 minutos no Pomodoro?', { duracao: 12000 });
      }, INATIVIDADE_MS);
    };
    const eventos = ['pointerdown', 'keydown', 'wheel'];
    eventos.forEach((e) => document.addEventListener(e, reiniciar, { passive: true }));
    reiniciar();
    return () => {
      clearTimeout(t);
      eventos.forEach((e) => document.removeEventListener(e, reiniciar));
    };
  }, [session]);

  if (m.oculta || m.tutorial || ESCONDER_EM.includes(caminho)) return null;

  const largura = desktop ? 124 : 88;
  const naAreaLogada = !!session;
  const baixo = desktop ? 16 : (naAreaLogada ? 78 : 12) + insets.bottom;

  function darDica() {
    const [emocao, texto] = DICAS[proximaDica.current % DICAS.length];
    proximaDica.current += 1;
    mascote.reagir(emocao, texto);
  }

  if (m.minimizada) {
    return (
      <View style={[styles.camada, { bottom: baixo + 4, right: desktop ? 20 : 12 }]} pointerEvents="box-none">
        <Pressable
          onPress={() => mascote.minimizar(false)}
          accessibilityRole="button"
          accessibilityLabel={`Mostrar a ${NOME_MASCOTE}`}
          style={({ hovered }) => [styles.mini, hovered && { transform: [{ scale: 1.06 }] }]}
        >
          <Coruja emocao="piscando" largura={70} style={{ marginTop: 8 }} />
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.camada, { bottom: baixo, right: desktop ? 12 : 4 }]} pointerEvents="box-none">
      {m.fala ? (
        <View
          key={m.falaId}
          style={[styles.balao, { maxWidth: desktop ? 300 : 250, marginRight: desktop ? 28 : 16 }]}
          dataSet={{ anim: 'surge' }}
          accessibilityLiveRegion="polite"
          aria-live="polite"
        >
          <View style={styles.balaoTopo}>
            <Text style={styles.nome}>{NOME_MASCOTE}</Text>
            <Pressable onPress={mascote.calar} hitSlop={10} accessibilityRole="button" accessibilityLabel="Fechar a fala">
              <Ionicons name="close" size={16} color={cores.textoSuave} />
            </Pressable>
          </View>
          {m.medalha ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Medalha id={m.medalha} tamanho={64} />
              <Text style={[styles.fala, { flex: 1 }]}>{m.fala}</Text>
            </View>
          ) : (
            <Text style={styles.fala}>{m.fala}</Text>
          )}
          <View style={styles.rabinho} />
        </View>
      ) : null}
      <View style={{ alignItems: 'flex-end' }}>
        <Pressable
          onPress={darDica}
          accessibilityRole="button"
          accessibilityLabel={`${NOME_MASCOTE}, a coruja do RevisãoTech. Toque para ouvir uma dica.`}
          style={({ hovered, pressed }) => [hovered && { transform: [{ translateY: -3 }] }, pressed && { transform: [{ scale: 0.96 }] }]}
        >
          <Coruja emocao={m.emocao} animando={!!m.fala} largura={largura} />
        </Pressable>
        <Pressable
          onPress={() => mascote.minimizar(true)}
          accessibilityRole="button"
          accessibilityLabel={`Recolher a ${NOME_MASCOTE}`}
          hitSlop={8}
          style={({ hovered }) => [styles.recolher, hovered && { backgroundColor: cores.primariaClara }]}
        >
          <Ionicons name="chevron-down" size={14} color={cores.textoSuave} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  camada: { position: 'absolute', alignItems: 'flex-end', zIndex: 50 },
  balao: {
    backgroundColor: cores.superficie,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: cores.borda,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 12,
    marginBottom: -26, // encosta na cabeça da Revi (o quadro tem espaço vazio em cima)
    zIndex: 2,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  balaoTopo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 },
  nome: { fontFamily: DISPLAY, fontSize: 13, fontWeight: '800', color: cores.primaria },
  fala: { fontSize: 14.5, lineHeight: 20, color: cores.texto },
  rabinho: {
    position: 'absolute',
    bottom: -7,
    right: 34,
    width: 14,
    height: 14,
    backgroundColor: cores.superficie,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: cores.borda,
    transform: [{ rotate: '45deg' }],
  },
  recolher: {
    position: 'absolute',
    top: 30,
    left: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  mini: {
    width: 58,
    height: 58,
    borderRadius: 29,
    overflow: 'hidden',
    alignItems: 'center',
    backgroundColor: cores.primariaClara,
    borderWidth: 2,
    borderColor: cores.superficie,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
});
