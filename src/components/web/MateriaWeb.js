/**
 * Uma matéria — versão web (desktop): tabela de tópicos com as 3 revisões
 * (1, 7 e 30 dias) lado a lado e a situação de cada uma.
 */
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { formatarDataCurta, paraDataBR } from '@/lib/datas';
import { descreverIntervalos, statusDaRevisao } from '@/lib/revisao';
import { AcaoLinha, BotaoWeb, DISPLAY, Dificuldade, Folha, Pagina, Topo, web } from './base';

const VISUAL = {
  concluida: { cor: web.feito, fundo: web.feitoNevoa, icone: 'checkmark', texto: 'feita' },
  atrasada: { cor: web.atraso, fundo: web.atrasoNevoa, icone: 'alert-circle', texto: 'atrasada' },
  hoje: { cor: web.indigo, fundo: web.indigoNevoa, icone: 'ellipse', texto: 'hoje' },
  futura: { cor: web.tintaSuave, fundo: 'transparent', icone: null, texto: '' },
};

function CelulaRevisao({ r, hoje }) {
  // Revisão desligada nesta matéria
  if (!r) return <Text style={[st.colRev, { color: web.tintaFraca, fontSize: 14 }]} accessibilityLabel="Revisão não usada">—</Text>;
  const s = statusDaRevisao(r, hoje);
  const v = VISUAL[s];
  return (
    <View style={st.colRev} accessibilityLabel={`Revisão de ${r.intervalo_dias} dias: ${formatarDataCurta(r.data_prevista)}${v.texto ? `, ${v.texto}` : ''}`}>
      <View style={[st.rev, { backgroundColor: v.fundo }, s === 'futura' && { borderWidth: 1, borderColor: web.linha }]}>
        {v.icone ? <Ionicons name={v.icone} size={s === 'hoje' ? 8 : 14} color={v.cor} /> : null}
        <Text style={[st.revData, { color: s === 'futura' ? web.tinta : v.cor }]}>{formatarDataCurta(r.data_prevista)}</Text>
        {v.texto && s !== 'concluida' ? <Text style={[st.revStatus, { color: v.cor }]}>{v.texto}</Text> : null}
      </View>
    </View>
  );
}

export default function MateriaWeb({ materia, conteudos, hoje, voltar, aoRegistrar, aoEditar, aoExcluir, aoFocar }) {
  const feitas = conteudos.reduce((s, c) => s + c.revisoes.filter((r) => r.concluida_em).length, 0);
  const total = conteudos.length * 3;
  const apoio = conteudos.length
    ? `${conteudos.length} tópico${conteudos.length === 1 ? '' : 's'} estudado${conteudos.length === 1 ? '' : 's'}. ${feitas} de ${total} revisões feitas.`
    : 'Nenhum tópico registrado ainda.';

  return (
    <Pagina>
      <Topo
        voltar={{ rotulo: 'Matérias', onPress: voltar }}
        titulo={materia.nome}
        cor={materia.cor_hex}
        apoio={apoio}
        acoes={
          <>
            <BotaoWeb titulo="Editar matéria" icone="create-outline" variante="secundario" onPress={() => router.push({ pathname: '/materia/nova', params: { editar: materia.id } })} />
            <BotaoWeb titulo="Registrar estudo" icone="add" onPress={aoRegistrar} />
          </>
        }
      />

      {conteudos.length === 0 ? (
        <Folha style={st.vazio}>
          <Text style={st.vazioTitulo}>O que você estudou de {materia.nome}?</Text>
          <Text style={st.vazioTexto}>Registre o tópico e a data. As revisões ficam marcadas para {descreverIntervalos(materia?.revisoes)} depois.</Text>
          <BotaoWeb titulo="Registrar estudo" icone="add" onPress={aoRegistrar} style={{ marginTop: 18, alignSelf: 'flex-start' }} />
        </Folha>
      ) : (
        <Folha>
          <View style={[st.linha, st.cabecalho]}>
            <Text style={[st.colTopico, st.rotulo]}>Tópico</Text>
            <Text style={[st.colDif, st.rotulo]}>Dificuldade</Text>
            <Text style={[st.colData, st.rotulo]}>Estudado em</Text>
            <Text style={[st.colRev, st.rotulo]}>Revisão de 1 dia</Text>
            <Text style={[st.colRev, st.rotulo]}>De 7 dias</Text>
            <Text style={[st.colRev, st.rotulo]}>De 30 dias</Text>
            <View style={st.colAcoes} />
          </View>
          {conteudos.map((c, i) => (
            <View key={c.id} dataSet={{ linha: '1' }} style={[st.linha, i < conteudos.length - 1 && st.divisor]}>
              <Text style={[st.colTopico, st.topico]} numberOfLines={2}>{c.titulo}</Text>
              <View style={st.colDif}><Dificuldade valor={c.dificuldade} /></View>
              <Text style={[st.colData, st.texto]}>{paraDataBR(c.data_estudo)}</Text>
              {[1, 7, 30].map((d) => (
                <CelulaRevisao key={d} r={c.revisoes.find((r) => r.intervalo_dias === d)} hoje={hoje} />
              ))}
              <View style={st.colAcoes}>
                <AcaoLinha icone="timer-outline" rotulo={`Estudar ${c.titulo} com o Pomodoro`} onPress={() => aoFocar(c)} />
                <AcaoLinha icone="create-outline" rotulo={`Editar ${c.titulo}`} onPress={() => aoEditar(c)} />
                <AcaoLinha icone="trash-outline" rotulo={`Excluir ${c.titulo}`} perigo onPress={() => aoExcluir(c)} />
              </View>
            </View>
          ))}
        </Folha>
      )}
    </Pagina>
  );
}

const st = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingVertical: 15 },
  cabecalho: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: web.linha },
  divisor: { borderBottomWidth: 1, borderBottomColor: web.linha },
  rotulo: { fontSize: 13, fontWeight: '700', color: web.tintaFraca },
  colTopico: { flex: 1, minWidth: 0 },
  colDif: { width: 90 },
  colData: { width: 100 },
  colRev: { width: 150 },
  colAcoes: { width: 110, flexDirection: 'row', justifyContent: 'flex-end' },
  topico: { fontSize: 16, fontWeight: '700', color: web.tinta },
  texto: { fontSize: 15, color: web.tintaSuave },
  rev: { flexDirection: 'row', alignItems: 'center', gap: 7, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  revData: { fontSize: 14, fontWeight: '700' },
  revStatus: { fontSize: 13 },
  vazio: { padding: 32 },
  vazioTitulo: { fontFamily: DISPLAY, fontSize: 24, fontWeight: '700', color: web.tinta },
  vazioTexto: { fontSize: 16, color: web.tintaSuave, marginTop: 6, lineHeight: 23, maxWidth: 560 },
});
