/**
 * Blocos extras da tela inicial no celular (os mesmos dados da versão web):
 * - Agenda: próximos dias com as revisões marcadas na cor de cada matéria.
 * - Foco: cronômetro atual com atalho para o Pomodoro.
 * - Sua semana: minutos de foco nos últimos 7 dias.
 */
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Cartao } from '@/components/ui';
import { usePomodoro } from '@/contexts/PomodoroContext';
import { deDataISO, formatarCronometro } from '@/lib/datas';
import { cores, espaco, raio } from '@/theme';

const DIA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

export function AgendaCelular({ dias = [] }) {
  if (!dias.length) return null;
  return (
    <View style={{ marginTop: espaco.xl }}>
      <Text style={styles.titulo}>Agenda de revisões</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.agenda}>
        {dias.map((d) => {
          const data = deDataISO(d.data);
          const hoje = d.relativo === 0;
          const passado = d.relativo < 0;
          return (
            <View
              key={d.data}
              style={[styles.dia, hoje && styles.diaHoje]}
              accessibilityLabel={`${hoje ? 'Hoje' : `${DIA[data.getDay()]} ${data.getDate()}`}: ${d.pendentes} revisões${d.atrasadas ? `, ${d.atrasadas} atrasadas` : ''}`}
            >
              <Text style={[styles.diaSemana, hoje && { color: cores.branco }, passado && { color: cores.textoSuave }]}>{hoje ? 'hoje' : DIA[data.getDay()]}</Text>
              <Text style={[styles.diaNumero, hoje && { color: cores.branco }, passado && { color: cores.textoSuave }]}>{data.getDate()}</Text>
              <View style={styles.marcas}>
                {d.itens.slice(0, 6).map((it) => (
                  <View
                    key={it.id}
                    style={[
                      styles.marca,
                      it.status === 'feita'
                        ? { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: hoje ? cores.branco : cores.lavandaForte }
                        : { backgroundColor: hoje ? cores.branco : it.cor },
                      it.status === 'atrasada' && { borderWidth: 2, borderColor: cores.perigo },
                    ]}
                  />
                ))}
              </View>
              {d.atrasadas ? <Text style={styles.diaAtraso}>{d.atrasadas} atras.</Text> : null}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

export function FocoESemana({ m }) {
  const p = usePomodoro();
  const rodando = p.status === 'rodando';
  const dias = m?.ultimos7Dias ?? [0, 0, 0, 0, 0, 0, 0];
  const max = Math.max(1, ...dias);
  const hoje = new Date();
  return (
    <View style={styles.linha}>
      <Cartao style={styles.foco} onPress={() => router.navigate('/pomodoro')} acessibilidade="Abrir o Pomodoro">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Ionicons name="timer-outline" size={16} color={cores.primaria} />
          <Text style={styles.cartaoRotulo}>{p.modo === 'foco' ? 'Foco' : 'Pausa'}</Text>
        </View>
        <Text style={styles.tempo}>{formatarCronometro(p.restanteMs)}</Text>
        <Pressable
          onPress={rodando ? p.pausar : p.iniciar}
          accessibilityRole="button"
          accessibilityLabel={rodando ? 'Pausar o foco' : 'Iniciar o foco'}
          style={styles.focoBotao}
        >
          <Ionicons name={rodando ? 'pause' : 'play'} size={16} color={cores.branco} />
          <Text style={styles.focoBotaoTexto}>{rodando ? 'Pausar' : p.status === 'pausado' ? 'Continuar' : 'Iniciar'}</Text>
        </Pressable>
      </Cartao>
      <Cartao style={styles.semana} onPress={() => router.navigate('/progresso')} acessibilidade={`Minutos de foco nos últimos 7 dias: ${dias.join(', ')}. Abrir o Progresso`}>
        <Text style={styles.cartaoRotulo}>Sua semana</Text>
        <View style={styles.barras}>
          {dias.map((v, i) => {
            const d = new Date(hoje);
            d.setDate(d.getDate() - (6 - i));
            return (
              <View key={i} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                <View style={styles.trilho}>
                  <View style={[styles.barra, { height: `${Math.max(v ? 8 : 0, (v / max) * 100)}%` }, i === 6 && { backgroundColor: cores.primaria }]} />
                </View>
                <Text style={[styles.barraDia, i === 6 && { color: cores.texto, fontWeight: '800' }]}>{DIA[d.getDay()].charAt(0).toUpperCase()}</Text>
              </View>
            );
          })}
        </View>
      </Cartao>
    </View>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: 18, fontWeight: '800', color: cores.texto, marginBottom: espaco.md },
  agenda: { gap: 8, paddingRight: espaco.lg },
  dia: { width: 58, paddingVertical: 10, borderRadius: raio.md, backgroundColor: cores.superficie, borderWidth: 1, borderColor: cores.borda, alignItems: 'center', minHeight: 104 },
  diaHoje: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  diaSemana: { fontSize: 12, fontWeight: '700', color: cores.textoSecundario },
  diaNumero: { fontSize: 22, fontWeight: '800', color: cores.texto, marginTop: 2 },
  marcas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 3, marginTop: 8, maxWidth: 40 },
  marca: { width: 9, height: 9, borderRadius: 3 },
  diaAtraso: { fontSize: 10, fontWeight: '800', color: cores.perigo, marginTop: 'auto', paddingTop: 6 },
  linha: { flexDirection: 'row', gap: espaco.md, marginTop: espaco.xl },
  foco: { flex: 1, padding: espaco.lg },
  semana: { flex: 1.2, padding: espaco.lg },
  cartaoRotulo: { fontSize: 13, fontWeight: '800', color: cores.textoSecundario },
  tempo: { fontSize: 32, fontWeight: '800', color: cores.texto, letterSpacing: -1, marginVertical: 6, fontVariant: ['tabular-nums'] },
  focoBotao: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: cores.primaria, borderRadius: raio.pilula, paddingVertical: 8 },
  focoBotaoTexto: { color: cores.branco, fontWeight: '800', fontSize: 14 },
  barras: { flexDirection: 'row', gap: 5, height: 92, marginTop: 10 },
  trilho: { flex: 1, width: '100%', justifyContent: 'flex-end', backgroundColor: cores.trilho, borderRadius: 5, overflow: 'hidden' },
  barra: { width: '100%', backgroundColor: cores.lavandaForte, borderRadius: 5 },
  barraDia: { fontSize: 11, color: cores.textoSuave },
});
