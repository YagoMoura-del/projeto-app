/**
 * Matérias — versão web (desktop): tabela com o andamento de cada matéria
 * e o formulário "Registrar estudo" fixo à direita.
 */
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { formatarDataCurta } from '@/lib/datas';
import { descreverIntervalos } from '@/lib/revisao';
import { AcaoLinha, BotaoWeb, DISPLAY, Folha, Pagina, Secao, Topo, web } from './base';

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

function Linha({ m, aoExcluir, ultima }) {
  const pct = m.revisoes_total ? Math.round((m.revisoes_feitas / m.revisoes_total) * 100) : 0;
  const abrir = () => router.push({ pathname: '/materia/[id]', params: { id: m.id } });
  return (
    <Pressable
      onPress={abrir}
      accessibilityRole="link"
      accessibilityLabel={`Abrir ${m.nome}`}
      style={({ hovered }) => [st.linha, !ultima && st.divisor, hovered && { backgroundColor: web.hover }]}
    >
      <View style={[st.colNome, { flexDirection: 'row', alignItems: 'center', gap: 14 }]}>
        <View style={[st.cor, { backgroundColor: m.cor_hex }]} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={st.nome} numberOfLines={1}>{m.nome}</Text>
          <Text style={st.sub} numberOfLines={1}>
            {plural(m.total_conteudos, 'tópico', 'tópicos')}
            {m.proxima_revisao ? `, próxima em ${formatarDataCurta(m.proxima_revisao)}` : ''}
            {m.revisoes_config && m.revisoes_config.length < 3 ? `, revisões de ${descreverIntervalos(m.revisoes_config)}` : ''}
          </Text>
        </View>
      </View>
      <View style={st.colRevisar}>
        {m.revisoes_hoje ? (
          <>
            <Text style={[st.texto, { fontWeight: '700' }]}>{plural(m.revisoes_hoje, 'revisão', 'revisões')}</Text>
            {m.revisoes_atrasadas ? <Text style={[st.textoFraco, { color: web.atraso }]}>{m.revisoes_atrasadas} atrasada{m.revisoes_atrasadas > 1 ? 's' : ''}</Text> : null}
          </>
        ) : (
          <Text style={st.textoFraco}>Nada hoje</Text>
        )}
      </View>
      <View style={st.colProgresso}>
        <View style={st.trilho}>
          <View dataSet={{ anim: 'faixa' }} style={[st.valor, { width: `${pct}%`, backgroundColor: m.cor_hex }]} />
        </View>
        <Text style={st.pct}>{m.revisoes_feitas}/{m.revisoes_total}</Text>
      </View>
      <View style={st.colAcoes}>
        <AcaoLinha icone="create-outline" rotulo={`Editar ${m.nome}`} onPress={() => router.push({ pathname: '/materia/nova', params: { editar: m.id } })} />
        <AcaoLinha icone="trash-outline" rotulo={`Excluir ${m.nome}`} perigo onPress={() => aoExcluir(m)} />
        <Ionicons name="chevron-forward" size={18} color={web.tintaFraca} />
      </View>
    </Pressable>
  );
}

export default function MateriasWeb({ materias, aoExcluir, formulario }) {
  const topicos = materias.reduce((t, m) => t + m.total_conteudos, 0);
  const hoje = materias.reduce((t, m) => t + m.revisoes_hoje, 0);
  const apoio = materias.length
    ? `${plural(materias.length, 'matéria', 'matérias')} e ${plural(topicos, 'tópico estudado', 'tópicos estudados')}${hoje ? `. ${plural(hoje, 'revisão', 'revisões')} para hoje.` : '.'}`
    : 'Crie uma matéria para cada disciplina do curso. Depois registre o que estudou em cada uma.';

  return (
    <Pagina>
      <Topo
        titulo="Matérias"
        apoio={apoio}
        acoes={<BotaoWeb titulo="Nova matéria" icone="add" variante="secundario" onPress={() => router.push('/materia/nova')} />}
      />
      <View style={st.colunas}>
        <View style={{ flex: 1, minWidth: 0 }}>
          {materias.length === 0 ? (
            <Folha style={st.vazio}>
              <Text style={st.vazioTitulo}>Nenhuma matéria ainda.</Text>
              <Text style={st.vazioTexto}>Exemplos: Banco de Dados, Programação Mobile, Redes. Cada uma ganha uma cor na agenda.</Text>
              <BotaoWeb titulo="Criar primeira matéria" icone="add" onPress={() => router.push('/materia/nova')} style={{ marginTop: 18, alignSelf: 'flex-start' }} />
            </Folha>
          ) : (
            <Folha>
              <View style={[st.linha, st.cabecalho]}>
                <Text style={[st.colNome, st.rotulo]}>Matéria</Text>
                <Text style={[st.colRevisar, st.rotulo]}>Para revisar</Text>
                <Text style={[st.colProgresso, st.rotulo]}>Revisões feitas</Text>
                <View style={st.colAcoes} />
              </View>
              {materias.map((m, i) => (
                <Linha key={m.id} m={m} aoExcluir={aoExcluir} ultima={i === materias.length - 1} />
              ))}
            </Folha>
          )}
        </View>
        <View style={st.lateral}>
          <Secao titulo="Registrar estudo" tour="registrar">
            <Text style={st.lateralTexto}>O RevisãoTech agenda as revisões de 1, 7 e 30 dias a partir da data do estudo.</Text>
            <Folha style={{ padding: 22 }}>{formulario}</Folha>
          </Secao>
        </View>
      </View>
    </Pagina>
  );
}

const st = StyleSheet.create({
  colunas: { flexDirection: 'row', gap: 36, alignItems: 'flex-start' },
  lateral: { width: 360 },
  lateralTexto: { fontSize: 15, color: web.tintaSuave, marginTop: -6, marginBottom: 14, lineHeight: 21 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 20, paddingVertical: 16 },
  cabecalho: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: web.linha },
  divisor: { borderBottomWidth: 1, borderBottomColor: web.linha },
  rotulo: { fontSize: 13, fontWeight: '700', color: web.tintaFraca },
  colNome: { flex: 1, minWidth: 0 },
  colNum: { width: 64 },
  colRevisar: { width: 120 },
  colProgresso: { width: 160, flexDirection: 'row', alignItems: 'center', gap: 10 },
  colProxima: { width: 80 },
  colAcoes: { width: 96, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 2 },
  cor: { width: 12, height: 12, borderRadius: 4 },
  sub: { fontSize: 14, color: web.tintaSuave, marginTop: 2 },
  nome: { fontFamily: DISPLAY, fontSize: 18, fontWeight: '700', color: web.tinta, letterSpacing: -0.2 },
  texto: { fontSize: 15, color: web.tinta },
  textoFraco: { fontSize: 14, color: web.tintaFraca, fontWeight: '400' },
  trilho: { flex: 1, height: 6, borderRadius: 3, backgroundColor: web.trilho, overflow: 'hidden' },
  valor: { height: 6, borderRadius: 3 },
  pct: { fontSize: 13, color: web.tintaSuave, width: 40 },
  vazio: { padding: 32 },
  vazioTitulo: { fontFamily: DISPLAY, fontSize: 24, fontWeight: '700', color: web.tinta },
  vazioTexto: { fontSize: 16, color: web.tintaSuave, marginTop: 6, lineHeight: 23, maxWidth: 520 },
});
