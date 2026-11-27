/**
 * Logotipo do RevisãoTech: livro aberto com um "check" em forma de seta
 * subindo (revisar = progredir). Desenhado em SVG para ficar nítido em
 * qualquer tamanho, no celular e na web.
 */
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Polygon } from 'react-native-svg';
import { cores } from '@/theme';

export function IconeLogo({ tamanho = 48, cor = cores.primaria, corDetalhe = cores.branco }) {
  return (
    <Svg width={tamanho} height={tamanho * 0.86} viewBox="0 0 64 55" accessibilityLabel="Logotipo RevisãoTech">
      {/* Páginas de baixo (espessura do livro) */}
      <Path d="M3 18 L3 50 Q17 46 31 52 L31 48 Q17 42 7 45 L7 18 Z" fill={cor} opacity={0.55} />
      <Path d="M61 18 L61 50 Q47 46 33 52 L33 48 Q47 42 57 45 L57 18 Z" fill={cor} opacity={0.55} />
      {/* Página esquerda */}
      <Path d="M8 14 Q20 12 31 19 L31 47 Q20 40 8 42 Z" fill={cor} />
      {/* Página direita */}
      <Path d="M56 14 Q44 12 33 19 L33 47 Q44 40 56 42 Z" fill={cor} />
      {/* Linhas das páginas */}
      <Path d="M13 22 Q20 21 26 24" stroke={corDetalhe} strokeWidth={1.6} strokeLinecap="round" fill="none" opacity={0.55} />
      <Path d="M13 28 Q20 27 26 30" stroke={corDetalhe} strokeWidth={1.6} strokeLinecap="round" fill="none" opacity={0.55} />
      {/* Check + seta subindo: contorno na cor da marca e miolo claro */}
      <Path d="M17 29 L27 38 L49 9" stroke={cor} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d="M17 29 L27 38 L47 11.5" stroke={corDetalhe} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Polygon points="40,6 56,1 53,17" fill={cor} />
    </Svg>
  );
}

/**
 * Logo completo (ícone + nome).
 * variante: 'horizontal' (ícone ao lado) | 'vertical' (ícone em cima)
 * claro: true para usar sobre fundo escuro (menu lateral)
 */
export default function Logo({ variante = 'horizontal', tamanho = 36, claro = false, tamanhoTexto }) {
  const corMarca = claro ? cores.branco : cores.primaria;
  const corDetalhe = claro ? cores.menu : cores.branco;
  const corTexto = claro ? cores.branco : cores.texto;
  const vertical = variante === 'vertical';
  return (
    <View style={[styles.base, vertical ? styles.vertical : styles.horizontal]}>
      <IconeLogo tamanho={tamanho} cor={corMarca} corDetalhe={corDetalhe} />
      <Text
        style={[
          styles.nome,
          { color: corTexto, fontSize: tamanhoTexto ?? (vertical ? tamanho * 0.42 : tamanho * 0.5) },
        ]}
        numberOfLines={1}
      >
        RevisãoTech
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center' },
  horizontal: { flexDirection: 'row', gap: 8 },
  vertical: { gap: 6 },
  nome: { fontWeight: '800', letterSpacing: -0.6 },
});
