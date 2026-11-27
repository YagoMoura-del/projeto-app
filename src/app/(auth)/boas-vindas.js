/**
 * Primeira tela para quem não está logado.
 * - Desktop: página de apresentação (hero + funcionalidades + benefícios).
 * - Celular: tela de abertura com a marca, que segue para o login.
 */
import { useCallback, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import Logo from '@/components/Logo';
import { Brilho, IlustracaoEstudo, Mancha, Ondas } from '@/components/Ilustracao';
import { Botao, useDesktop } from '@/components/ui';
import { cores, espaco, raio, sombra } from '@/theme';

const FUNCIONALIDADES = [
  ['calendar', 'Revisão espaçada automática', 'Registre o que estudou e o app agenda as revisões em +1, +7 e +30 dias.'],
  ['list', 'Painel do dia', 'Veja na hora o que está atrasado, o que é para hoje e o que vem por aí.'],
  ['timer', 'Pomodoro integrado', 'Foco e pausas no mesmo lugar, com o tempo líquido salvo automaticamente.'],
  ['stats-chart', 'Progresso e histórico', 'Acompanhe retenção por matéria, tempo de foco e revisões concluídas.'],
];

const BENEFICIOS = [
  ['flash', 'Menos esquecimento', 'A curva do esquecimento perde força quando você revisa no momento certo.'],
  ['flag', 'Pontos fracos à vista', 'Classifique a dificuldade e priorize o que mais precisa de atenção.'],
  ['shield-checkmark', 'Seus dados protegidos', 'Cada conta só enxerga os próprios registros (LGPD).'],
];

function Fundo() {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
      <Defs>
        <LinearGradient id="bv" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#F7F5FF" />
          <Stop offset="1" stopColor="#E6E0FD" />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#bv)" />
    </Svg>
  );
}

function Abertura() {
  // O cronômetro só roda enquanto a abertura está NA FRENTE. Antes ele
  // continuava valendo com a tela escondida na pilha e jogava o usuário
  // para o login no meio do cadastro (o campo "sumia" ao digitar).
  useFocusEffect(
    useCallback(() => {
      const t = setTimeout(() => router.replace('/login'), 2200);
      return () => clearTimeout(t);
    }, [])
  );
  return (
    <Pressable style={{ flex: 1 }} onPress={() => router.replace('/login')} accessibilityRole="button" accessibilityLabel="Continuar para o login">
      <SafeAreaView style={styles.abertura}>
        <Fundo />
        <Brilho tamanho={24} style={{ position: 'absolute', top: '22%', right: '16%' }} />
        <Brilho tamanho={18} style={{ position: 'absolute', top: '66%', left: '10%' }} />
        <Logo variante="vertical" tamanho={120} tamanhoTexto={42} />
        <Text style={styles.aberturaTexto}>Estude melhor.{'\n'}Conquiste mais.</Text>
        <Ondas altura={260} style={styles.ondas} />
      </SafeAreaView>
    </Pressable>
  );
}

function Landing() {
  const { width } = useWindowDimensions();
  const rolagem = useRef(null);
  const secoes = useRef({});
  const ir = (nome) => rolagem.current?.scrollTo({ y: (secoes.current[nome] ?? 0) - 20, animated: true });
  const marcar = (nome) => (e) => {
    secoes.current[nome] = e.nativeEvent.layout.y;
  };
  const larguraIlustracao = Math.min(560, width * 0.42);

  return (
    <ScrollView ref={rolagem} style={{ flex: 1, backgroundColor: cores.fundo }}>
      <View style={styles.hero} onLayout={marcar('sobre')}>
        <Fundo />
        <Mancha largura={520} altura={380} style={{ position: 'absolute', right: -40, top: 40, opacity: 0.8 }} />
        <View style={styles.nav}>
          <Logo tamanho={36} tamanhoTexto={22} />
          <Brilho tamanho={18} cor={cores.lavandaForte} style={{ marginLeft: espaco.xl }} />
          <View style={styles.navLinks}>
            {[['Sobre', 'sobre'], ['Funcionalidades', 'funcionalidades'], ['Benefícios', 'beneficios']].map(([rotulo, alvo]) => (
              <Pressable key={alvo} onPress={() => ir(alvo)} accessibilityRole="link" style={({ hovered }) => [styles.navLink, hovered && { opacity: 0.7 }]}>
                <Text style={styles.navLinkTexto}>{rotulo}</Text>
              </Pressable>
            ))}
          </View>
          <Botao titulo="Entrar" compacto onPress={() => router.push('/login')} />
        </View>
        <View style={styles.heroCorpo}>
          <View style={{ flex: 1, maxWidth: 560 }}>
            <Text style={styles.heroTitulo}>Estude melhor.{'\n'}Conquiste mais.</Text>
            <Text style={styles.heroTexto}>Organize seus estudos, acompanhe seu progresso e revise o que realmente importa.</Text>
            <Botao titulo="Começar agora" iconeDireita="arrow-forward" onPress={() => router.push('/cadastro')} style={{ alignSelf: 'flex-start', marginTop: espaco.xxl }} />
          </View>
          <View style={{ alignItems: 'center' }}>
            <Brilho tamanho={26} style={{ position: 'absolute', top: 0, left: 20 }} />
            <IlustracaoEstudo largura={larguraIlustracao} />
          </View>
        </View>
      </View>

      <View style={styles.secao} onLayout={marcar('funcionalidades')}>
        <Text style={styles.secaoTitulo}>Funcionalidades</Text>
        <Text style={styles.secaoTexto}>Tudo o que você precisa para estudar com método, em um só lugar.</Text>
        <View style={styles.grade}>
          {FUNCIONALIDADES.map(([icone, titulo, texto]) => (
            <View key={titulo} style={styles.cartao}>
              <View style={styles.cartaoIcone}>
                <Ionicons name={icone} size={24} color={cores.primaria} />
              </View>
              <Text style={styles.cartaoTitulo}>{titulo}</Text>
              <Text style={styles.cartaoTexto}>{texto}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={[styles.secao, { paddingTop: 0 }]} onLayout={marcar('beneficios')}>
        <Text style={styles.secaoTitulo}>Benefícios</Text>
        <View style={styles.grade}>
          {BENEFICIOS.map(([icone, titulo, texto]) => (
            <View key={titulo} style={[styles.cartao, { flexBasis: 300 }]}>
              <View style={[styles.cartaoIcone, { backgroundColor: cores.primaria }]}>
                <Ionicons name={icone} size={22} color={cores.branco} />
              </View>
              <Text style={styles.cartaoTitulo}>{titulo}</Text>
              <Text style={styles.cartaoTexto}>{texto}</Text>
            </View>
          ))}
        </View>
        <View style={styles.chamada}>
          <Text style={styles.chamadaTexto}>Pronto para lembrar por mais tempo?</Text>
          <Botao titulo="Criar conta grátis" iconeDireita="arrow-forward" variante="contorno" onPress={() => router.push('/cadastro')} style={{ borderColor: cores.branco }} />
        </View>
        <Text style={styles.rodape}>RevisãoTech · Projeto Final — Curso Técnico em Desenvolvimento de Sistemas</Text>
      </View>
    </ScrollView>
  );
}

export default function BoasVindas() {
  const desktop = useDesktop();
  return desktop ? <Landing /> : <Abertura />;
}

const styles = StyleSheet.create({
  abertura: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 120, overflow: 'hidden' },
  aberturaTexto: { fontSize: 22, color: cores.textoSecundario, textAlign: 'center', marginTop: espaco.lg, lineHeight: 30 },
  ondas: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  hero: { minHeight: 620, paddingHorizontal: 64, paddingTop: espaco.xl, paddingBottom: 64, overflow: 'hidden' },
  nav: { flexDirection: 'row', alignItems: 'center', maxWidth: 1240, width: '100%', alignSelf: 'center' },
  navLinks: { flexDirection: 'row', gap: espaco.xl, marginLeft: espaco.xl, flex: 1 },
  navLink: { paddingVertical: 6 },
  navLinkTexto: { fontSize: 15, fontWeight: '700', color: cores.texto },
  heroCorpo: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: espaco.xxl, maxWidth: 1240, width: '100%', alignSelf: 'center', marginTop: espaco.xxl },
  heroTitulo: { fontSize: 60, lineHeight: 66, fontWeight: '800', color: cores.texto, letterSpacing: -2 },
  heroTexto: { fontSize: 20, lineHeight: 30, color: cores.textoSecundario, marginTop: espaco.xl, maxWidth: 480 },
  secao: { paddingHorizontal: 64, paddingVertical: 64, maxWidth: 1240 + 128, width: '100%', alignSelf: 'center' },
  secaoTitulo: { fontSize: 32, fontWeight: '800', color: cores.texto, letterSpacing: -1 },
  secaoTexto: { fontSize: 17, color: cores.textoSecundario, marginTop: 6 },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.xl, marginTop: espaco.xl },
  cartao: { flex: 1, flexBasis: 240, backgroundColor: cores.superficie, borderRadius: raio.xl, padding: espaco.xl, borderWidth: 1, borderColor: '#EEEBFB', ...sombra },
  cartaoIcone: { width: 48, height: 48, borderRadius: raio.md, backgroundColor: cores.primariaClara, alignItems: 'center', justifyContent: 'center', marginBottom: espaco.lg },
  cartaoTitulo: { fontSize: 18, fontWeight: '800', color: cores.texto, marginBottom: 6 },
  cartaoTexto: { fontSize: 15, lineHeight: 22, color: cores.textoSecundario },
  chamada: { marginTop: 56, backgroundColor: cores.primaria, borderRadius: raio.xl, padding: espaco.xxl, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: espaco.xl, flexWrap: 'wrap' },
  chamadaTexto: { fontSize: 26, fontWeight: '800', color: cores.branco, letterSpacing: -0.6, flexShrink: 1 },
  rodape: { textAlign: 'center', color: cores.textoSuave, marginTop: espaco.xxl, fontSize: 13 },
});
