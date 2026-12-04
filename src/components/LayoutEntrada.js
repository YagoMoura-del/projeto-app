/**
 * Moldura das telas de login, cadastro e recuperação de senha.
 * - Desktop: painel da marca à esquerda (lavanda) + formulário à direita.
 * - Celular: logo grande no topo, formulário abaixo e ondas no rodapé.
 */
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import Logo from '@/components/Logo';
import { Ondas } from '@/components/Ilustracao';
import { EvitarTeclado, useDesktop } from '@/components/ui';
import CurvaMemoria from '@/components/web/CurvaMemoria';
import { DISPLAY, entrada, web } from '@/components/web/base';
import { cores, espaco } from '@/theme';

function FundoLavanda() {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
      <Defs>
        <LinearGradient id="lav" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={cores.fundo} />
          <Stop offset="1" stopColor={cores.lavanda} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#lav)" />
    </Svg>
  );
}

export default function LayoutEntrada({ children, slogan = 'Estude hoje. Lembre por mais tempo.' }) {
  const desktop = useDesktop();
  const { width } = useWindowDimensions();

  if (desktop) {
    return (
      <View style={styles.desktop}>
        <View style={styles.painelMarca}>
          <Logo tamanho={32} tamanhoTexto={20} claro />
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <Text style={styles.marcaTitulo} dataSet={entrada(0)}>Revise no dia certo e lembre por mais tempo.</Text>
            <Text style={styles.marcaTexto} dataSet={entrada(1)}>Revisões marcadas para 1, 7 e 30 dias depois de cada estudo.</Text>
            <View style={{ marginTop: 36 }}>
              <CurvaMemoria largura={Math.min(460, width * 0.4)} altura={220} claro />
            </View>
          </View>
        </View>
        <ScrollView style={styles.painelForm} contentContainerStyle={styles.painelFormConteudo} keyboardShouldPersistTaps="handled">
          <View style={{ width: '100%', maxWidth: 400 }} dataSet={entrada(1)}>{children}</View>
        </ScrollView>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.celular} edges={['top', 'bottom']}>
      <FundoLavanda />
      <Ondas altura={150} style={styles.ondas} intensidade={0.7} />
      <EvitarTeclado>
        <ScrollView
          contentContainerStyle={styles.celularConteudo}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ alignItems: 'center', marginBottom: espaco.xl }}>
            <Logo variante="vertical" tamanho={96} tamanhoTexto={36} />
            <Text style={[styles.slogan, { fontSize: 17, marginTop: espaco.sm }]}>Organize seus estudos e{'\n'}acompanhe seu progresso.</Text>
          </View>
          <View style={{ width: '100%', maxWidth: 440, alignSelf: 'center' }}>{children}</View>
        </ScrollView>
      </EvitarTeclado>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  desktop: { flex: 1, flexDirection: 'row', backgroundColor: cores.superficie },
  painelMarca: { flex: 1, backgroundColor: web.menu, paddingHorizontal: 56, paddingVertical: 40, overflow: 'hidden' },
  marcaTitulo: { fontFamily: DISPLAY, fontSize: 44, lineHeight: 50, fontWeight: '700', color: '#fff', letterSpacing: -1.2, maxWidth: 500 },
  marcaTexto: { fontSize: 18, lineHeight: 27, color: 'rgba(255,255,255,0.72)', marginTop: 16, maxWidth: 440 },
  slogan: { fontSize: 22, color: cores.textoSecundario, textAlign: 'center', marginTop: espaco.lg, lineHeight: 30 },
  ondas: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  painelForm: { flex: 1, backgroundColor: cores.superficie },
  painelFormConteudo: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: espaco.xxl * 1.5 },
  celular: { flex: 1, backgroundColor: cores.fundo },
  celularConteudo: { flexGrow: 1, justifyContent: 'center', padding: espaco.xl, paddingBottom: 120 },
});
