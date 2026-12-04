/**
 * Página inicial (desktop). O destaque é a curva do esquecimento com as
 * revisões de 1, 7 e 30 dias: mostra em um desenho o que o app faz.
 */
import { useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Logo from '@/components/Logo';
import CurvaMemoria from './CurvaMemoria';
import { BotaoWeb, DISPLAY, entrada, web } from './base';
import { useTema } from '@/lib/tema';

const PASSOS = [
  ['Registre o que estudou', 'Escolha a matéria, escreva o tópico e a data. Leva menos de um minuto.'],
  ['Revise quando o app pedir', 'As revisões ficam marcadas para 1, 7 e 30 dias depois. O painel mostra o que é para hoje e o que atrasou.'],
  ['Veja o que ficou', 'Acompanhe quantas revisões você fez no prazo, por matéria, e quanto tempo de foco teve em cada dia.'],
];

const RECURSOS = [
  ['calendar-outline', 'Agenda de revisões', 'Os próximos 14 dias com as revisões de cada matéria, na cor dela.'],
  ['timer-outline', 'Pomodoro ligado ao tópico', 'O tempo de cada foco fica registrado no que você estava estudando.'],
  ['stats-chart-outline', 'Progresso por período', 'Foco por dia e revisões no prazo nos últimos 7, 30 ou 90 dias.'],
  ['phone-portrait-outline', 'No celular e no computador', 'A mesma conta no navegador e no app, sempre sincronizada.'],
  ['shield-checkmark-outline', 'Seus dados são seus', 'Baixe tudo em um arquivo ou exclua a conta quando quiser (LGPD).'],
  ['cloud-done-outline', 'Nada se perde', 'Tudo fica salvo na nuvem. Troque de aparelho e continue de onde parou.'],
];

export default function LandingWeb() {
  const tema = useTema();
  const { width } = useWindowDimensions();
  const rolagem = useRef(null);
  const posicoes = useRef({});
  const ir = (nome) => rolagem.current?.scrollTo({ y: (posicoes.current[nome] ?? 0) - 24, animated: true });
  const marcar = (nome) => (e) => {
    posicoes.current[nome] = e.nativeEvent.layout.y;
  };
  const larguraCurva = Math.min(600, Math.max(420, width * 0.4));

  return (
    <ScrollView ref={rolagem} style={{ flex: 1, backgroundColor: web.fundo }}>
      <View style={st.faixa}>
        <View style={st.nav}>
          <Logo tamanho={32} tamanhoTexto={20} />
          <View style={st.navLinks}>
            {[['Como funciona', 'como'], ['Recursos', 'recursos']].map(([rotulo, alvo]) => (
              <Pressable key={alvo} onPress={() => ir(alvo)} accessibilityRole="link">
                {({ hovered }) => <Text style={[st.navLink, hovered && { color: web.indigo }]}>{rotulo}</Text>}
              </Pressable>
            ))}
          </View>
          <Pressable
            onPress={tema.alternar}
            accessibilityRole="button"
            accessibilityLabel={tema.escuro ? 'Usar tema claro' : 'Usar tema escuro'}
            style={({ hovered }) => [st.botaoTema, hovered && { backgroundColor: web.indigoNevoa }]}
          >
            <Ionicons name={tema.escuro ? 'sunny-outline' : 'moon-outline'} size={19} color={web.tintaSuave} />
          </Pressable>
          <BotaoWeb titulo="Entrar" variante="sutil" onPress={() => router.push('/login')} />
          <BotaoWeb titulo="Criar conta" onPress={() => router.push('/cadastro')} />
        </View>

        <View style={st.hero}>
          <View style={{ flex: 1, minWidth: 0, maxWidth: 560 }}>
            <Text style={st.heroTitulo} accessibilityRole="header" dataSet={entrada(0)}>Revise no dia certo e lembre por mais tempo.</Text>
            <Text style={st.heroTexto} dataSet={entrada(1)}>
              Você registra o que estudou. O RevisãoTech marca as revisões para 1, 7 e 30 dias depois e mostra, a cada dia, o que precisa ser revisado.
            </Text>
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 32 }} dataSet={entrada(2)}>
              <BotaoWeb titulo="Criar conta grátis" onPress={() => router.push('/cadastro')} style={{ height: 50, paddingHorizontal: 24 }} />
              <BotaoWeb titulo="Já tenho conta" variante="secundario" onPress={() => router.push('/login')} style={{ height: 50 }} />
            </View>
          </View>
          <View style={st.curvaCaixa} dataSet={entrada(1)}>
            <Text style={st.curvaTitulo}>Quanto você lembra de um conteúdo</Text>
            <View style={st.curvaLegenda}>
              <View style={st.legendaItem}>
                <View style={[st.legendaLinha, { backgroundColor: web.indigo }]} />
                <Text style={st.legendaTexto}>com revisões</Text>
              </View>
              <View style={st.legendaItem}>
                <View style={[st.legendaLinha, { backgroundColor: web.curvaSem }]} />
                <Text style={st.legendaTexto}>sem revisão</Text>
              </View>
            </View>
            <CurvaMemoria largura={larguraCurva} altura={280} />
          </View>
        </View>
      </View>

      <View style={st.secao} onLayout={marcar('como')}>
        <Text style={st.secaoTitulo}>Como funciona</Text>
        <View style={st.passos}>
          {PASSOS.map(([titulo, texto], i) => (
            <View key={titulo} style={st.passo}>
              <Text style={st.passoNumero}>{i + 1}</Text>
              <Text style={st.passoTitulo}>{titulo}</Text>
              <Text style={st.passoTexto}>{texto}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={[st.secao, { paddingTop: 0 }]} onLayout={marcar('recursos')}>
        <Text style={st.secaoTitulo}>Recursos</Text>
        <View style={st.recursos}>
          {RECURSOS.map(([icone, titulo, texto]) => (
            <View key={titulo} style={st.recurso}>
              <Ionicons name={icone} size={24} color={web.indigo} />
              <View style={{ flex: 1 }}>
                <Text style={st.recursoTitulo}>{titulo}</Text>
                <Text style={st.recursoTexto}>{texto}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={st.chamada}>
        <View style={st.chamadaConteudo}>
          <Text style={st.chamadaTitulo}>Comece pela matéria que mais cai na próxima prova.</Text>
          <BotaoWeb titulo="Criar conta grátis" variante="secundario" onPress={() => router.push('/cadastro')} style={{ height: 50, paddingHorizontal: 24 }} />
        </View>
        <Text style={st.rodape}>RevisãoTech, projeto final do Curso Técnico em Desenvolvimento de Sistemas.</Text>
      </View>
    </ScrollView>
  );
}

const LARGURA = 1200;
const st = StyleSheet.create({
  botaoTema: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  faixa: { paddingHorizontal: 56, paddingTop: 24, paddingBottom: 72, backgroundColor: web.papel, borderBottomWidth: 1, borderBottomColor: web.linha },
  nav: { flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: LARGURA, width: '100%', alignSelf: 'center' },
  navLinks: { flexDirection: 'row', gap: 28, marginLeft: 40, flex: 1 },
  navLink: { fontSize: 15, fontWeight: '600', color: web.tintaSuave },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 56, maxWidth: LARGURA, width: '100%', alignSelf: 'center', marginTop: 72 },
  heroTitulo: { fontFamily: DISPLAY, fontSize: 60, lineHeight: 64, fontWeight: '700', color: web.tinta, letterSpacing: -2 },
  heroTexto: { fontSize: 19, lineHeight: 29, color: web.tintaSuave, marginTop: 22, maxWidth: 500 },
  curvaCaixa: { paddingTop: 4 },
  curvaTitulo: { fontSize: 15, fontWeight: '700', color: web.tinta },
  curvaLegenda: { flexDirection: 'row', gap: 18, marginTop: 8, marginBottom: 8 },
  legendaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendaLinha: { width: 18, height: 3, borderRadius: 2 },
  legendaTexto: { fontSize: 13, color: web.tintaSuave },
  secao: { paddingHorizontal: 56, paddingVertical: 80, maxWidth: LARGURA + 112, width: '100%', alignSelf: 'center' },
  secaoTitulo: { fontFamily: DISPLAY, fontSize: 36, fontWeight: '700', color: web.tinta, letterSpacing: -1 },
  passos: { flexDirection: 'row', gap: 40, marginTop: 36 },
  passo: { flex: 1, backgroundColor: web.papel, borderRadius: 18, borderWidth: 1, borderColor: web.linha, borderTopWidth: 4, borderTopColor: web.indigo, padding: 24, shadowColor: web.sombra, shadowOpacity: 1, shadowRadius: 14, shadowOffset: { width: 0, height: 4 } },
  passoNumero: { fontFamily: DISPLAY, fontSize: 44, fontWeight: '700', color: web.indigo, lineHeight: 48 },
  passoTitulo: { fontSize: 19, fontWeight: '800', color: web.tinta, marginTop: 12 },
  passoTexto: { fontSize: 16, lineHeight: 24, color: web.tintaSuave, marginTop: 6 },
  recursos: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 28, gap: 20 },
  recurso: { flexBasis: 340, flexGrow: 1, flexDirection: 'row', gap: 14, padding: 22, backgroundColor: web.papel, borderRadius: 16, borderWidth: 1, borderColor: web.linha, shadowColor: web.sombra, shadowOpacity: 1, shadowRadius: 12, shadowOffset: { width: 0, height: 3 } },
  recursoTitulo: { fontSize: 17, fontWeight: '800', color: web.tinta },
  recursoTexto: { fontSize: 15, lineHeight: 22, color: web.tintaSuave, marginTop: 4 },
  chamada: { backgroundColor: web.menu, paddingHorizontal: 56, paddingTop: 64, paddingBottom: 28 },
  chamadaConteudo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 32, maxWidth: LARGURA, width: '100%', alignSelf: 'center' },
  chamadaTitulo: { fontFamily: DISPLAY, fontSize: 34, lineHeight: 40, fontWeight: '700', color: '#fff', letterSpacing: -0.8, flexShrink: 1, maxWidth: 640 },
  rodape: { color: 'rgba(255,255,255,0.55)', fontSize: 13, marginTop: 56, maxWidth: LARGURA, width: '100%', alignSelf: 'center' },
});
