/**
 * Primeira tela para quem não está logado.
 * - Desktop: página de apresentação (LandingWeb).
 * - Celular: tela de abertura com a marca, que segue para o login.
 */
import { useCallback } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import LandingWeb from '@/components/web/LandingWeb';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import Logo from '@/components/Logo';
import { Brilho, Ondas } from '@/components/Ilustracao';
import { useDesktop } from '@/components/ui';
import { cores, espaco } from '@/theme';

function Fundo() {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
      <Defs>
        <LinearGradient id="bv" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={cores.fundo} />
          <Stop offset="1" stopColor={cores.lavanda} />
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

export default function BoasVindas() {
  const desktop = useDesktop();
  return desktop ? <LandingWeb /> : <Abertura />;
}

const styles = StyleSheet.create({
  abertura: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 120, overflow: 'hidden' },
  aberturaTexto: { fontSize: 22, color: cores.textoSecundario, textAlign: 'center', marginTop: espaco.lg, lineHeight: 30 },
  ondas: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
