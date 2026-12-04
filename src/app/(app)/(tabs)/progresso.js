/**
 * Progresso e histórico (RF10): revisões feitas, foco acumulado,
 * retenção por matéria e histórico recente de revisões e focos.
 */
import { useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import ProgressoWeb from '@/components/web/ProgressoWeb';
import {
  BarraProgresso,
  Botao,
  Carregando,
  Cartao,
  CartaoIndicador,
  Chip,
  EstadoErro,
  EstadoVazio,
  Tela,
  useDesktop,
} from '@/components/ui';
import { useDados } from '@/hooks/useDados';
import { formatarDataCurta, tempoRelativo } from '@/lib/datas';
import { carregarDashboard } from '@/services/dashboard';
import { cores, espaco, fonte } from '@/theme';

const PERIODOS = [7, 30, 90];

function horasOuMin(min) {
  return min >= 60 ? `${Math.round(min / 60)}h` : `${min} min`;
}

function Subida({ texto, valor }) {
  // Sem mudança (0): texto neutro, sem a seta verde de "subiu".
  if (!valor) return <Text style={[styles.subida, { color: cores.textoSuave }]}>{texto.replace(/^\+/, '')}</Text>;
  return (
    <Text style={styles.subida}>
      <Ionicons name="arrow-up" size={12} color={cores.sucesso} /> {texto}
    </Text>
  );
}

/** Minutos de foco por dia no período (o mesmo gráfico da versão web). */
function GraficoFoco({ dias }) {
  const [escolhido, setEscolhido] = useState(null);
  if (!dias.length) return null;
  const max = Math.max(1, ...dias.map((d) => d.minutos));
  const total = dias.reduce((t, d) => t + d.minutos, 0);
  const atual = escolhido ?? null;
  const rotulo = (iso) => (iso === dias[dias.length - 1].data ? 'hoje' : formatarDataCurta(iso));
  return (
    <Cartao style={styles.bloco}>
      <Text style={styles.blocoTitulo}>Foco por dia</Text>
      <Text style={fonte.legenda}>
        {atual ? `${rotulo(atual.data)}: ${atual.minutos} min de foco` : `${total} min no período, ${Math.round(total / dias.length)} min por dia em média. Toque numa barra.`}
      </Text>
      <View style={styles.grafico} accessibilityLabel={`Minutos de foco por dia: ${dias.map((d) => `${rotulo(d.data)} ${d.minutos}`).join(', ')}`}>
        {dias.map((d, i) => (
          <Pressable
            key={d.data}
            onPress={() => setEscolhido(escolhido?.data === d.data ? null : d)}
            style={{ flex: 1, height: '100%', justifyContent: 'flex-end', paddingHorizontal: dias.length > 30 ? 0.5 : dias.length > 7 ? 1 : 4 }}
            accessibilityLabel={`${rotulo(d.data)}: ${d.minutos} minutos`}
          >
            <View
              style={{
                height: d.minutos ? `${Math.max(4, (d.minutos / max) * 100)}%` : 2,
                borderRadius: 3,
                backgroundColor: escolhido?.data === d.data ? cores.primariaEscura : d.minutos ? (i === dias.length - 1 ? cores.primaria : cores.lavandaForte) : cores.borda,
              }}
            />
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={fonte.legenda}>{rotulo(dias[0].data)}</Text>
        <Text style={fonte.legenda}>hoje</Text>
      </View>
    </Cartao>
  );
}

export default function Progresso() {
  const desktop = useDesktop();
  const [periodo, setPeriodo] = useState(7);
  const { dados: m, carregando, atualizando, erro, recarregar, atualizar } = useDados(
    () => carregarDashboard({ periodoDias: periodo }),
    [periodo]
  );

  if (carregando && !m) return <Tela><Carregando mensagem="Calculando sua evolução..." /></Tela>;
  if (erro) return <Tela><EstadoErro mensagem={erro} aoTentarNovamente={recarregar} /></Tela>;

  if (desktop) return <ProgressoWeb m={m} periodo={periodo} aoMudarPeriodo={setPeriodo} />;

  const semDados = m.porMateria.length === 0;

  const chipsPeriodo = (
    <View style={styles.periodos}>
      {PERIODOS.map((d) => (
        <Chip key={d} rotulo={`${d} dias`} ativo={periodo === d} onPress={() => setPeriodo(d)} />
      ))}
    </View>
  );

  const cabecalho = (
    <View style={styles.cabecalho}>
      {!desktop ? <Ionicons name="stats-chart" size={24} color={cores.primaria} /> : null}
      <View style={{ flex: 1 }}>
        <Text style={[fonte.titulo, !desktop && { fontSize: 24 }]}>Progresso e histórico</Text>
        {desktop ? <Text style={styles.sub}>Acompanhe sua evolução nos estudos.</Text> : null}
      </View>
      {desktop ? chipsPeriodo : null}
    </View>
  );

  if (semDados) {
    return (
      <Tela rolar>
        {cabecalho}
        <EstadoVazio
          icone="stats-chart-outline"
          titulo="Ainda sem métricas"
          mensagem="Cadastre matérias, registre seus estudos e use o Pomodoro. Sua evolução aparece aqui."
          acao={<Botao titulo="Cadastrar matéria" icone="add" onPress={() => router.navigate('/materias')} />}
        />
      </Tela>
    );
  }

  const indicadores = (
    <View style={styles.indicadores}>
      <CartaoIndicador
        compacto={!desktop}
        icone="checkmark-circle"
        corIcone={cores.sucesso}
        fundoIcone={cores.sucessoClaro}
        rotulo="Revisões feitas"
        valor={m.periodo.revisoes}
        detalhe={<Subida valor={m.revisoesSemana} texto={`+${m.revisoesSemana} nesta semana`} />}
      />
      <CartaoIndicador
        compacto={!desktop}
        icone="time"
        rotulo="Foco acumulado"
        valor={m.periodo.minutos}
        unidade="min"
        detalhe={<Subida valor={m.minutosMes} texto={`+${horasOuMin(m.minutosMes)} este mês`} />}
      />
      {desktop ? (
        <CartaoIndicador
          icone="analytics"
          corIcone={cores.alerta}
          fundoIcone={cores.alertaClaro}
          rotulo="Retenção média"
          valor={m.retencao === null ? '—' : `${m.retencao}%`}
          detalhe={<Text style={fonte.legenda}>Revisões feitas no prazo</Text>}
        />
      ) : null}
    </View>
  );

  const retencao = (
    <Cartao style={styles.bloco}>
      <Text style={styles.blocoTitulo}>Retenção por matéria</Text>
      {m.retencaoPorMateria.length === 0 ? (
        <Text style={fonte.legenda}>Assim que alguma revisão vencer, a retenção de cada matéria aparece aqui.</Text>
      ) : (
        m.retencaoPorMateria.map((mat) => (
          <View key={mat.id} style={styles.retencaoLinha}>
            <View style={[styles.ponto, { backgroundColor: mat.cor_hex }]} />
            <View style={{ flex: 1 }}>
              <View style={styles.retencaoTopo}>
                <Text style={styles.retencaoNome} numberOfLines={1}>{mat.nome}</Text>
                <Text style={styles.retencaoPct}>{mat.percentual}%</Text>
              </View>
              <BarraProgresso valor={mat.percentual / 100} cor={mat.cor_hex} altura={7} />
            </View>
          </View>
        ))
      )}
      <Text style={[fonte.legenda, { marginTop: espaco.sm }]}>Percentual de revisões concluídas dentro do prazo.</Text>
    </Cartao>
  );

  const historico = (
    <Cartao style={styles.bloco}>
      <Text style={styles.blocoTitulo}>Histórico recente</Text>
      {m.historico.length === 0 ? (
        <Text style={fonte.legenda}>Revisões concluídas e focos do Pomodoro aparecem aqui.</Text>
      ) : (
        m.historico.slice(0, desktop ? 6 : 10).map((h) => {
          const revisao = h.tipo === 'revisao';
          return (
            <View key={h.id} style={styles.hist}>
              <View style={[styles.histIcone, { backgroundColor: revisao ? cores.sucessoClaro : cores.primariaClara }]}>
                <Ionicons name={revisao ? 'checkmark' : 'timer'} size={16} color={revisao ? cores.sucesso : cores.primaria} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.histTitulo} numberOfLines={1}>{h.titulo}</Text>
                <Text style={fonte.legenda} numberOfLines={1}>
                  {revisao ? 'Revisão concluída' : h.detalhe} • {tempoRelativo(h.quando)}
                  {revisao && h.noPrazo === false ? ' • com atraso' : ''}
                </Text>
              </View>
            </View>
          );
        })
      )}
    </Cartao>
  );

  return (
    <Tela rolar refreshControl={<RefreshControl refreshing={atualizando} onRefresh={atualizar} tintColor={cores.primaria} />}>
      {cabecalho}
      {!desktop ? <View style={{ marginBottom: espaco.lg }}>{chipsPeriodo}</View> : null}
      {indicadores}
      {desktop ? (
        <View style={styles.linhaDesktop}>
          <View style={{ flex: 1.3 }}>{retencao}</View>
          <View style={{ flex: 1 }}>{historico}</View>
        </View>
      ) : (
        <View style={{ gap: espaco.lg, marginTop: espaco.lg }}>
          <View style={styles.indicadores}>
            <CartaoIndicador
              compacto
              icone="analytics"
              corIcone={cores.alerta}
              fundoIcone={cores.alertaClaro}
              rotulo="No prazo"
              valor={m.retencao === null ? '—' : `${m.retencao}%`}
              detalhe={<Text style={fonte.legenda}>das revisões</Text>}
            />
            <CartaoIndicador
              compacto
              icone="flame"
              corIcone={cores.perigo}
              fundoIcone={cores.perigoClaro}
              rotulo="Dias seguidos"
              valor={m.diasSeguidos}
              detalhe={<Text style={fonte.legenda}>estudando</Text>}
            />
          </View>
          <GraficoFoco dias={m.focoPorDia || []} />
          {retencao}
          {historico}
        </View>
      )}
    </Tela>
  );
}

const styles = StyleSheet.create({
  grafico: { flexDirection: 'row', height: 120, alignItems: 'flex-end' },
  cabecalho: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, marginBottom: espaco.lg },
  sub: { fontSize: 15, color: cores.textoSecundario, marginTop: 4 },
  periodos: { flexDirection: 'row', gap: espaco.sm },
  indicadores: { flexDirection: 'row', gap: espaco.lg, flexWrap: 'wrap' },
  subida: { color: cores.sucesso, fontWeight: '700', fontSize: 13 },
  linhaDesktop: { flexDirection: 'row', gap: espaco.xl, marginTop: espaco.xl, alignItems: 'flex-start' },
  bloco: { padding: espaco.xl, gap: espaco.lg },
  blocoTitulo: { fontSize: 18, fontWeight: '800', color: cores.texto },
  retencaoLinha: { flexDirection: 'row', alignItems: 'center', gap: espaco.md },
  ponto: { width: 12, height: 12, borderRadius: 6 },
  retencaoTopo: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  retencaoNome: { fontSize: 15, fontWeight: '700', color: cores.texto, flex: 1 },
  retencaoPct: { fontSize: 15, fontWeight: '800', color: cores.texto },
  hist: { flexDirection: 'row', alignItems: 'center', gap: espaco.md },
  histIcone: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  histTitulo: { fontSize: 15, fontWeight: '700', color: cores.texto },
});
