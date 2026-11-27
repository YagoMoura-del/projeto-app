/**
 * Exibida quando as variáveis EXPO_PUBLIC_SUPABASE_* não foram definidas.
 * Substitui a "tela branca" por um diagnóstico claro (ver checklist do guia).
 */
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { cores, espaco, fonte, raio } from '@/theme';

export default function ConfiguracaoAusente() {
  return (
    <View style={styles.fundo}>
      <View style={styles.caixa}>
        <Ionicons name="construct-outline" size={40} color={cores.alerta} />
        <Text style={[fonte.subtitulo, { marginTop: espaco.md }]}>Configuração do Supabase ausente</Text>
        <Text style={styles.texto}>
          Defina EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY no arquivo .env (local) ou
          em Settings › Environment Variables (Vercel) e faça um novo deploy.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fundo: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: cores.fundo, padding: espaco.xl },
  caixa: { maxWidth: 440, alignItems: 'center', backgroundColor: cores.superficie, padding: espaco.xl, borderRadius: raio.lg },
  texto: { ...fonte.corpo, color: cores.textoSecundario, textAlign: 'center', marginTop: espaco.sm, lineHeight: 22 },
});
