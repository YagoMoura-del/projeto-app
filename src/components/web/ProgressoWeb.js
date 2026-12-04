/**
 * Progresso — versão web (desktop): números do período numa faixa só,
 * gráfico de foco por dia na largura toda e, abaixo, revisões no prazo
 * por matéria e o histórico.
 */
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { tempoRelativo } from '@/lib/datas';
import { BotaoWeb, DISPLAY, Folha, Pagina, Secao, Segmentos, Topo, web } from './base';

const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const rotuloDia = (iso) => {
  const [, m, d] = iso.split('-').map(Number);
  return `${d} ${MES[m - 1]}`;
};
const horas = (min) => (min >= 60 ? `${Math.floor(min / 60)}h${min % 60 ? ` ${min % 60}` : ''}` : `${min}`);

function Numeros({ m }) {
  const itens = [
    { valor: String(m.periodo.revisoes), rotulo: 'revisões feitas', nota: `${m.revisoesSemana} nesta semana` },
    { valor: horas(m.periodo.minutos), unidade: m.periodo.minutos >= 60 ? '' : 'min', rotulo: 'de foco', nota: `${horas(m.minutosMes)}${m.minutosMes >= 60 ? '' : ' min'} neste mês` },
    { valor: m.retencao == null ? '—' : `${m.retencao}%`, rotulo: 'das revisões feitas no prazo', nota: 'desde o início' },
    { valor: String(m.diasSeguidos), rotulo: m.diasSeguidos === 1 ? 'dia seguido estudando' : 'dias seguidos estudando', nota: 'revisão ou foco por dia' },
  ];
  return (
    <Folha style={st.numeros} tour="numeros">
      {itens.map((it, i) => (
        <View key={it.rotulo} style={[st.numero, i > 0 && st.numeroDivisor]}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
            <Text style={st.numeroValor}>{it.valor}</Text>
            {it.unidade ? <Text style={st.numeroUnidade}>{it.unidade}</Text> : null}
          </View>
          <Text style={st.numeroRotulo}>{it.rotulo}</Text>
          <Text style={st.numeroNota}>{it.nota}</Text>
        </View>
      ))}
    </Folha>
  );
}

function Grafico({ dias }) {
  const [foco, setFoco] = useState(null);
  const max = Math.max(1, ...dias.map((d) => d.minutos));
  const passo = dias.length <= 7 ? 1 : dias.length <= 30 ? 5 : 15;
  const total = dias.reduce((t, d) => t + d.minutos, 0);
  const atual = foco ?? dias[dias.length - 1];
  return (
    <Folha style={{ padding: 24 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 18 }}>
        <Text style={st.graficoInfo}>
          {foco ? `${rotuloDia(atual.data)}: ${atual.minutos} min` : `${total} min no período, ${Math.round(total / dias.length)} min por dia em média`}
        </Text>
        <Text style={st.graficoEscala}>máximo {max} min</Text>
      </View>
      <View style={st.grafico} accessibilityLabel={`Minutos de foco por dia: ${dias.map((d) => `${rotuloDia(d.data)} ${d.minutos}`).join(', ')}`}>
        {[0.25, 0.5, 0.75].map((y) => (
          <View key={y} style={[st.grade, { bottom: `${y * 100}%` }]} />
        ))}
        {dias.map((d, i) => (
          <Pressable
            key={d.data}
            onHoverIn={() => setFoco(d)}
            onHoverOut={() => setFoco(null)}
            onPress={() => setFoco(d)}
            style={{ flex: 1, height: '100%', justifyContent: 'flex-end', paddingHorizontal: dias.length > 30 ? 1 : 3 }}
            accessibilityLabel={`${rotuloDia(d.data)}: ${d.minutos} minutos`}
          >
            <View
              dataSet={{ anim: 'barra' }}
              style={[
                st.barra,
                { animationDelay: `${0.2 + (i / dias.length) * 0.4}s` },
                { height: d.minutos ? `${Math.max(3, (d.minutos / max) * 100)}%` : 2, backgroundColor: d.minutos ? web.barra : web.linha },
                i === dias.length - 1 && d.minutos && { backgroundColor: web.indigo },
                foco?.data === d.data && { backgroundColor: web.indigoEscuro },
              ]}
            />
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: 'row', marginTop: 8 }}>
        {dias.map((d, i) => (
          <Text key={d.data} style={[st.eixo, { flex: 1 }]} numberOfLines={1}>
            {(dias.length - 1 - i) % passo === 0 ? (i === dias.length - 1 ? 'hoje' : rotuloDia(d.data)) : ''}
          </Text>
        ))}
      </View>
    </Folha>
  );
}

function NoPrazo({ lista }) {
  if (!lista.length) {
    return <Text style={st.vazioTexto}>Quando alguma revisão vencer, você vê aqui quanto de cada matéria foi revisado no prazo.</Text>;
  }
  return (
    <Folha>
      {lista.map((mat, i) => (
        <View key={mat.id} style={[st.retLinha, i > 0 && st.divisor]}>
          <View style={[st.cor, { backgroundColor: mat.cor_hex }]} />
          <Text style={st.retNome} numberOfLines={1}>{mat.nome}</Text>
          <View style={st.retTrilho}>
            <View dataSet={{ anim: 'faixa' }} style={[st.retValor, { width: `${mat.percentual}%`, backgroundColor: mat.cor_hex }]} />
          </View>
          <Text style={st.retPct}>{mat.percentual}%</Text>
          <Text style={st.retTotal}>{mat.total} {mat.total === 1 ? 'revisão' : 'revisões'}</Text>
        </View>
      ))}
    </Folha>
  );
}

function Historico({ itens }) {
  if (!itens.length) return <Text style={st.vazioTexto}>Revisões concluídas e focos do Pomodoro aparecem aqui.</Text>;
  return (
    <Folha>
      {itens.slice(0, 8).map((h, i) => {
        const revisao = h.tipo === 'revisao';
        return (
          <View key={h.id} style={[st.histLinha, i > 0 && st.divisor]}>
            <Ionicons name={revisao ? 'checkmark-circle' : 'timer'} size={20} color={revisao ? (h.noPrazo === false ? web.medio : web.feito) : web.indigo} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={st.histTitulo} numberOfLines={1}>{h.titulo}</Text>
              <Text style={st.histDetalhe} numberOfLines={1}>
                {revisao ? (h.noPrazo === false ? 'Revisão feita com atraso' : 'Revisão feita no prazo') : h.detalhe}
              </Text>
            </View>
            <Text style={st.histQuando}>{tempoRelativo(h.quando)}</Text>
          </View>
        );
      })}
    </Folha>
  );
}

export default function ProgressoWeb({ m, periodo, aoMudarPeriodo }) {
  const periodos = (
    <Segmentos
      rotulo="Período"
      valor={periodo}
      aoMudar={aoMudarPeriodo}
      opcoes={[7, 30, 90].map((d) => ({ valor: d, rotulo: `${d} dias` }))}
    />
  );

  if (!m || m.porMateria.length === 0) {
    return (
      <Pagina>
        <Topo titulo="Progresso" apoio="Seus números aparecem aqui assim que você registrar estudos e usar o Pomodoro." />
        <Folha style={{ padding: 32 }}>
          <Text style={st.vazioTitulo}>Ainda não há o que medir.</Text>
          <Text style={st.vazioTexto}>Crie uma matéria, registre o que estudou e conclua as revisões. O gráfico de foco e as revisões no prazo vêm em seguida.</Text>
          <BotaoWeb titulo="Ir para Matérias" icone="add" onPress={() => router.navigate('/materias')} style={{ marginTop: 18, alignSelf: 'flex-start' }} />
        </Folha>
      </Pagina>
    );
  }

  return (
    <Pagina>
      <Topo titulo="Progresso" apoio={`Seus estudos nos últimos ${periodo} dias.`} acoes={periodos} />
      <Numeros m={m} />
      <Secao titulo="Foco por dia" style={{ marginTop: 36 }}>
        <Grafico dias={m.focoPorDia || []} />
      </Secao>
      <View style={st.colunas}>
        <Secao titulo="Revisões no prazo, por matéria" style={{ flex: 1, minWidth: 0 }}>
          <NoPrazo lista={m.retencaoPorMateria} />
        </Secao>
        <Secao titulo="Histórico" style={{ flex: 1, minWidth: 0 }}>
          <Historico itens={m.historico} />
        </Secao>
      </View>
    </Pagina>
  );
}

const st = StyleSheet.create({
  numeros: { flexDirection: 'row' },
  numero: { flex: 1, paddingVertical: 22, paddingHorizontal: 24 },
  numeroDivisor: { borderLeftWidth: 1, borderLeftColor: web.linha },
  numeroValor: { fontFamily: DISPLAY, fontSize: 44, lineHeight: 48, fontWeight: '700', color: web.tinta, letterSpacing: -1.5 },
  numeroUnidade: { fontSize: 16, color: web.tintaSuave },
  numeroRotulo: { fontSize: 15, color: web.tinta, marginTop: 4 },
  numeroNota: { fontSize: 13, color: web.tintaFraca, marginTop: 2 },
  graficoInfo: { fontSize: 15, color: web.tintaSuave },
  graficoEscala: { fontSize: 13, color: web.tintaFraca },
  grafico: { height: 220, flexDirection: 'row', alignItems: 'flex-end', borderBottomWidth: 1, borderBottomColor: web.linhaForte },
  grade: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: web.grade },
  barra: { width: '100%', maxWidth: 64, alignSelf: 'center', borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  eixo: { fontSize: 12, color: web.tintaFraca, textAlign: 'center', overflow: 'visible' },
  colunas: { flexDirection: 'row', gap: 32, marginTop: 36, alignItems: 'flex-start' },
  divisor: { borderTopWidth: 1, borderTopColor: web.linha },
  cor: { width: 10, height: 10, borderRadius: 3 },
  retLinha: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 14 },
  retNome: { width: 170, fontSize: 15, fontWeight: '700', color: web.tinta },
  retTrilho: { flex: 1, height: 8, borderRadius: 4, backgroundColor: web.trilho, overflow: 'hidden' },
  retValor: { height: 8, borderRadius: 4 },
  retPct: { width: 44, textAlign: 'right', fontFamily: DISPLAY, fontSize: 17, fontWeight: '700', color: web.tinta },
  retTotal: { width: 90, textAlign: 'right', fontSize: 13, color: web.tintaFraca },
  histLinha: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingVertical: 13 },
  histTitulo: { fontSize: 15, fontWeight: '700', color: web.tinta },
  histDetalhe: { fontSize: 13, color: web.tintaSuave, marginTop: 1 },
  histQuando: { fontSize: 13, color: web.tintaFraca },
  vazioTitulo: { fontFamily: DISPLAY, fontSize: 24, fontWeight: '700', color: web.tinta },
  vazioTexto: { fontSize: 15, color: web.tintaSuave, lineHeight: 22, marginTop: 6, maxWidth: 560 },
});
