/**
 * Janela de confirmação no visual do RevisãoTech (usada na web).
 * Fica montada uma vez no layout raiz e atende a lib/confirmar.js.
 */
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Botao } from '@/components/ui';
import { registrarConfirmacao } from '@/lib/confirmar';
import { cores, espaco, raio } from '@/theme';

export default function ConfirmacaoHost() {
  const [pedido, setPedido] = useState(null);

  useEffect(() => registrarConfirmacao(setPedido), []);

  const responder = (resposta) => {
    pedido?.responder(resposta);
    setPedido(null);
  };

  if (!pedido) return null;
  const { titulo, mensagem, textoConfirmar, destrutivo } = pedido;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={() => responder(false)}>
      <View style={styles.fundo}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => responder(false)} accessibilityLabel="Cancelar" />
        <View style={styles.caixa} accessibilityRole="alert" aria-modal dataSet={{ anim: 'surge' }}>
          <View style={[styles.icone, { backgroundColor: destrutivo ? cores.perigoClaro : cores.primariaClara }]}>
            <Ionicons name={destrutivo ? 'warning-outline' : 'help-circle-outline'} size={26} color={destrutivo ? cores.perigo : cores.primaria} />
          </View>
          <Text style={styles.titulo}>{titulo}</Text>
          {mensagem ? <Text style={styles.mensagem}>{mensagem}</Text> : null}
          <View style={styles.botoes}>
            <Botao titulo="Cancelar" variante="neutro" onPress={() => responder(false)} style={{ flex: 1 }} />
            <Botao
              titulo={textoConfirmar}
              variante={destrutivo ? 'perigo' : 'primario'}
              onPress={() => responder(true)}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundo: { flex: 1, backgroundColor: 'rgba(28,22,80,0.45)', alignItems: 'center', justifyContent: 'center', padding: espaco.lg },
  caixa: { width: '100%', maxWidth: 420, backgroundColor: cores.superficie, borderRadius: raio.xl, padding: espaco.xl, alignItems: 'center' },
  icone: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginBottom: espaco.md },
  titulo: { fontSize: 19, fontWeight: '800', color: cores.texto, textAlign: 'center' },
  mensagem: { fontSize: 15, color: cores.textoSecundario, textAlign: 'center', marginTop: espaco.sm, lineHeight: 22 },
  botoes: { flexDirection: 'row', gap: espaco.md, marginTop: espaco.xl, alignSelf: 'stretch' },
});
