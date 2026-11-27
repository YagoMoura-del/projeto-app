/** Logotipo do RevisãoTech usado nas telas de login e cadastro. */
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { cores, espaco } from '@/theme';

export default function Marca({ subtitulo }) {
  return (
    <View style={styles.marca}>
      <View style={styles.logo}>
        <Ionicons name="repeat" size={30} color={cores.branco} />
      </View>
      <Text style={styles.nome}>
        Revisão<Text style={{ color: cores.primaria }}>Tech</Text>
      </Text>
      {subtitulo ? <Text style={styles.subtitulo}>{subtitulo}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  marca: { alignItems: 'center', marginBottom: espaco.xl },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: cores.primaria,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: espaco.md,
    transform: [{ rotate: '-8deg' }],
  },
  nome: { fontSize: 30, fontWeight: '800', color: cores.texto, letterSpacing: -0.8 },
  subtitulo: { fontSize: 15, color: cores.textoSuave, marginTop: 6, textAlign: 'center', maxWidth: 320, lineHeight: 21 },
});
