/**
 * Campos de formulário específicos: data de estudo, caixa de seleção
 * (consentimento LGPD) e contador numérico (configuração do Pomodoro).
 */
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { deDataBR, hojeISO, mascararDataBR, paraDataBR, somarDias } from '@/lib/datas';
import { cores, espaco, raio } from '@/theme';

/**
 * Data de estudo (RN04): atalhos "Hoje" e "Ontem" + campo DD/MM/AAAA.
 * Funciona igual no celular e na web, sem bibliotecas extras.
 */
export function SeletorData({ valor, aoMudar, erro }) {
  const hoje = hojeISO();
  const ontem = somarDias(hoje, -1);
  const [texto, setTexto] = useState(paraDataBR(valor));

  useEffect(() => {
    setTexto(paraDataBR(valor));
  }, [valor]);

  const atalhos = [
    ['Hoje', hoje],
    ['Ontem', ontem],
  ];

  function digitar(t) {
    const mascarado = mascararDataBR(t);
    setTexto(mascarado);
    if (mascarado.length === 10) aoMudar(deDataBR(mascarado) || 'invalida');
    else aoMudar(null);
  }

  return (
    <View style={{ marginBottom: espaco.lg }}>
      <View style={styles.linha}>
        {atalhos.map(([rotulo, data]) => {
          const ativo = valor === data;
          return (
            <Pressable
              key={rotulo}
              onPress={() => aoMudar(data)}
              accessibilityRole="radio"
              accessibilityLabel={rotulo}
              accessibilityState={{ selected: ativo }}
              style={[styles.chip, ativo && styles.chipAtivo]}
            >
              <Text style={[styles.chipTexto, ativo && { color: cores.primariaEscura }]}>{rotulo}</Text>
            </Pressable>
          );
        })}
        <View style={[styles.campo, erro && { borderColor: cores.perigo }]}>
          <Ionicons name="calendar-outline" size={18} color={cores.textoSuave} />
          <TextInput
            value={texto}
            onChangeText={digitar}
            placeholder="DD/MM/AAAA"
            placeholderTextColor={cores.textoSuave}
            keyboardType="number-pad"
            maxLength={10}
            accessibilityLabel="Data de estudo"
            style={styles.input}
          />
        </View>
      </View>
      {erro ? <Text style={styles.erro}>{erro}</Text> : null}
    </View>
  );
}

export function CaixaSelecao({ marcado, aoMudar, children, erro, rotulo }) {
  return (
    <View style={{ marginBottom: espaco.lg }}>
      <Pressable
        onPress={() => aoMudar(!marcado)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: marcado }}
        accessibilityLabel={rotulo}
        style={styles.caixaLinha}
      >
        <View style={[styles.caixa, marcado && styles.caixaMarcada, erro && !marcado && { borderColor: cores.perigo }]}>
          {marcado ? <Ionicons name="checkmark" size={16} color={cores.branco} /> : null}
        </View>
        <View style={{ flex: 1 }}>{children}</View>
      </Pressable>
      {erro ? <Text style={styles.erro}>{erro}</Text> : null}
    </View>
  );
}

export function Contador({ rotulo, valor, aoMudar, min, max, passo = 1, sufixo = 'min' }) {
  const mudar = (delta) => aoMudar(Math.min(max, Math.max(min, valor + delta)));
  return (
    <View style={styles.contador}>
      <Text style={styles.contadorRotulo}>{rotulo}</Text>
      <View style={styles.contadorControles}>
        <Pressable
          onPress={() => mudar(-passo)}
          disabled={valor <= min}
          accessibilityRole="button"
          accessibilityLabel={`Diminuir ${rotulo}`}
          style={[styles.contadorBotao, valor <= min && { opacity: 0.35 }]}
        >
          <Ionicons name="remove" size={18} color={cores.texto} />
        </Pressable>
        <Text style={styles.contadorValor} accessibilityLabel={`${rotulo}: ${valor} ${sufixo}`}>
          {valor} {sufixo}
        </Text>
        <Pressable
          onPress={() => mudar(passo)}
          disabled={valor >= max}
          accessibilityRole="button"
          accessibilityLabel={`Aumentar ${rotulo}`}
          style={[styles.contadorBotao, valor >= max && { opacity: 0.35 }]}
        >
          <Ionicons name="add" size={18} color={cores.texto} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', gap: espaco.sm, flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: espaco.lg,
    minHeight: 48,
    justifyContent: 'center',
    borderRadius: raio.md,
    borderWidth: 1.5,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  chipAtivo: { borderColor: cores.primaria, backgroundColor: cores.primariaClara },
  chipTexto: { fontWeight: '700', color: cores.textoSecundario },
  campo: {
    flex: 1,
    minWidth: 150,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm,
    borderWidth: 1.5,
    borderColor: cores.borda,
    borderRadius: raio.md,
    paddingHorizontal: espaco.md,
    minHeight: 48,
    backgroundColor: cores.superficie,
  },
  input: { flex: 1, fontSize: 16, color: cores.texto, ...(Platform.OS === 'web' ? { outlineStyle: 'none' } : null) },
  erro: { color: cores.perigo, fontSize: 13, marginTop: 4 },
  caixaLinha: { flexDirection: 'row', gap: espaco.md, alignItems: 'flex-start' },
  caixa: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: cores.borda,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
    backgroundColor: cores.superficie,
  },
  caixaMarcada: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  contador: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: espaco.sm },
  contadorRotulo: { fontSize: 15, fontWeight: '600', color: cores.texto },
  contadorControles: { flexDirection: 'row', alignItems: 'center', gap: espaco.md },
  contadorBotao: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: cores.borda,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.superficie,
  },
  contadorValor: { minWidth: 64, textAlign: 'center', fontSize: 16, fontWeight: '800', color: cores.texto, fontVariant: ['tabular-nums'] },
});
