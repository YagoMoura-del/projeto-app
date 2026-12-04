/**
 * Visão geral — versão web (desktop).
 * Destaque: agenda de 14 dias com as revisões de cada dia (cor da matéria).
 * Abaixo: o que revisar agora (com "Concluir" direto na linha) e, ao lado,
 * o cronômetro de foco e os números da semana.
 */
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { usePomodoro } from '@/contexts/PomodoroContext';
import { diferencaEmDias, formatarCronometro } from '@/lib/datas';
import { AcaoLinha, BotaoWeb, DISPLAY, Dificuldade, Folha, Pagina, Secao, Segmentos, Topo, dataPorExtenso, web } from './base';

const DIA_CURTO = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const dataLocal = (iso) => {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d);
};

/* ----------------------------- Agenda 14 dias ----------------------------- */

function Agenda({ dias }) {
  return (
    <Folha style={st.agenda}>
      {dias.map((d, i) => {
        const data = dataLocal(d.data);
        const hoje = d.relativo === 0;
        const passado = d.relativo < 0;
        const inicioDeMes = data.getDate() === 1 || i === 0;
        return (
          <View
            key={d.data}
            style={[st.dia, i > 0 && st.diaSeparador, hoje && st.diaHoje]}
            accessibilityLabel={`${hoje ? 'Hoje' : `${DIA_CURTO[data.getDay()]} ${data.getDate()}`}: ${d.pendentes} revisões pendentes${d.atrasadas ? `, ${d.atrasadas} atrasadas` : ''}${d.feitas ? `, ${d.feitas} feitas` : ''}`}
          >
            <Text style={[st.diaSemana, hoje && { color: web.sobreIndigo }, passado && { color: web.tintaFraca }]}>
              {hoje ? 'hoje' : DIA_CURTO[data.getDay()]}
            </Text>
            <Text style={[st.diaNumero, hoje && { color: web.sobreIndigo }, passado && { color: web.tintaFraca }]}>{data.getDate()}</Text>
            <Text style={[st.diaMes, hoje && { color: web.sobreIndigo, opacity: 0.7 }]}>{inicioDeMes ? data.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '') : ' '}</Text>
            <View style={st.marcas}>
              {d.itens.slice(0, 12).map((it) => (
                <View
                  key={it.id}
                  style={[
                    st.marca,
                    it.status === 'feita'
                      ? { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: hoje ? web.sobreIndigo : web.linhaForte }
                      : { backgroundColor: hoje ? web.sobreIndigo : it.cor },
                    it.status === 'atrasada' && { borderWidth: 2, borderColor: web.atraso },
                  ]}
                />
              ))}
              {d.itens.length > 12 ? <Text style={st.mais}>+{d.itens.length - 12}</Text> : null}
            </View>
            {d.atrasadas ? <Text style={st.diaAtraso}>{d.atrasadas} atrasada{d.atrasadas > 1 ? 's' : ''}</Text> : null}
          </View>
        );
      })}
    </Folha>
  );
}

function Legenda() {
  const item = (estilo, texto) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={[st.marca, estilo]} />
      <Text style={st.legendaTexto}>{texto}</Text>
    </View>
  );
  return (
    <View style={{ flexDirection: 'row', gap: 18 }}>
      {item({ backgroundColor: web.indigo }, 'Pendente (cor da matéria)')}
      {item({ backgroundColor: web.indigo, borderWidth: 2, borderColor: web.atraso }, 'Atrasada')}
      {item({ borderWidth: 1.5, borderColor: web.linhaForte }, 'Feita')}
    </View>
  );
}

/* ------------------------------ Fila de agora ----------------------------- */

function Linha({ revisao, hoje, aoConcluir, aoFocar, ultima }) {
  const [ocupado, setOcupado] = useState(false);
  const [saindo, setSaindo] = useState(false);
  const materia = revisao.conteudo?.materia;
  const atraso = diferencaEmDias(revisao.data_prevista, hoje);
  return (
    <View style={[st.linha, !ultima && st.linhaDivisor]} dataSet={saindo ? { anim: 'saida' } : { linha: '1' }}>
      <View style={[st.linhaCor, { backgroundColor: materia?.cor_hex || web.indigo }]} />
      <Pressable
        style={{ flex: 1, minWidth: 0 }}
        onPress={() => router.push({ pathname: '/materia/[id]', params: { id: materia?.id } })}
        accessibilityRole="link"
        accessibilityLabel={`${revisao.conteudo?.titulo}, ${materia?.nome}`}
      >
        {({ hovered }) => (
          <>
            <Text style={[st.linhaTitulo, hovered && { color: web.indigo }]} numberOfLines={1}>{revisao.conteudo?.titulo}</Text>
            <Text style={st.linhaMateria} numberOfLines={1}>
              {materia?.nome}, {revisao.numero}ª revisão ({revisao.intervalo_dias} {revisao.intervalo_dias > 1 ? 'dias' : 'dia'})
            </Text>
          </>
        )}
      </Pressable>
      <View style={st.colDif}><Dificuldade valor={revisao.conteudo?.dificuldade} /></View>
      <Text style={[st.colPrazo, atraso > 0 && { color: web.atraso, fontWeight: '700' }]}>
        {atraso > 0 ? `${atraso} dia${atraso > 1 ? 's' : ''} de atraso` : atraso === 0 ? 'Hoje' : atraso === -1 ? 'Amanhã' : `Em ${-atraso} dias`}
      </Text>
      <View style={st.colAcoes}>
        <AcaoLinha icone="timer-outline" rotulo="Estudar com o Pomodoro" onPress={() => aoFocar(revisao)} />
        {atraso < 0 ? (
          <View style={{ width: 118 }} />
        ) : (
        <BotaoWeb
          titulo="Concluir"
          icone="checkmark"
          variante="secundario"
          carregando={ocupado}
          onPress={async () => {
            // A linha desliza para fora antes de sumir da lista
            setSaindo(true);
            await new Promise((r) => setTimeout(r, 260));
            setOcupado(true);
            try {
              await aoConcluir(revisao);
            } finally {
              setOcupado(false);
              setSaindo(false);
            }
          }}
          style={{ height: 36, paddingHorizontal: 14 }}
        />
        )}
      </View>
    </View>
  );
}

function Grupo({ titulo, cor, itens, hoje, aoConcluir, aoFocar }) {
  if (!itens.length) return null;
  return (
    <View style={{ marginBottom: 22 }}>
      <Text style={[st.grupoTitulo, { color: cor }]}>{titulo} ({itens.length})</Text>
      <Folha>
        {itens.map((r, i) => (
          <Linha key={r.id} revisao={r} hoje={hoje} aoConcluir={aoConcluir} aoFocar={aoFocar} ultima={i === itens.length - 1} />
        ))}
      </Folha>
    </View>
  );
}

/* ----------------------------- Coluna da direita --------------------------- */

function Foco() {
  const p = usePomodoro();
  const rodando = p.status === 'rodando';
  const rotuloModo = p.modo === 'foco' ? 'Foco' : p.modo === 'curta' ? 'Pausa curta' : 'Pausa longa';
  return (
    <Folha style={st.foco}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={st.focoModo}>{rotuloModo}</Text>
        <Pressable onPress={() => router.navigate('/pomodoro')} accessibilityRole="link" accessibilityLabel="Abrir o Pomodoro">
          {({ hovered }) => <Text style={[st.link, hovered && { textDecorationLine: 'underline' }]}>Abrir Pomodoro</Text>}
        </Pressable>
      </View>
      <Text style={st.focoTempo} accessibilityLabel={`Tempo restante ${formatarCronometro(p.restanteMs)}`}>{formatarCronometro(p.restanteMs)}</Text>
      <View style={st.focoBarra}>
        <View dataSet={{ trilho: '1' }} style={[st.focoBarraValor, { width: `${Math.round((p.progresso || 0) * 100)}%` }]} />
      </View>
      <Text style={st.focoTopico} numberOfLines={1}>
        {p.conteudo ? `Estudando: ${p.conteudo.titulo}` : 'Nenhum tópico escolhido'}
      </Text>
      <BotaoWeb
        titulo={rodando ? 'Pausar' : p.status === 'pausado' ? 'Continuar' : 'Iniciar foco'}
        icone={rodando ? 'pause' : 'play'}
        onPress={rodando ? p.pausar : p.iniciar}
        style={{ marginTop: 16 }}
      />
    </Folha>
  );
}

function Semana({ m }) {
  const dias = m?.ultimos7Dias ?? [0, 0, 0, 0, 0, 0, 0];
  const max = Math.max(1, ...dias);
  const variacao = m?.variacaoFocoSemana;
  const linhas = [
    ['Revisões feitas no prazo', m?.retencao != null ? `${m.retencao}%` : '—'],
    ['Revisões concluídas', String(m?.revisoes.concluidas ?? 0)],
    ['Dias seguidos estudando', String(m?.diasSeguidos ?? 0)],
  ];
  const hoje = new Date();
  return (
    <Folha style={{ marginTop: 24, padding: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
        <Text style={st.colunaTitulo}>Sua semana</Text>
        {variacao != null && variacao !== 0 ? (
          <Text style={[st.variacao, { color: variacao > 0 ? web.feito : web.atraso, marginLeft: 0 }]}>
            {variacao > 0 ? '+' : ''}{variacao}% que a anterior
          </Text>
        ) : null}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
        <Text style={st.grande}>{m?.minutosSemana ?? 0}</Text>
        <Text style={st.grandeUnidade}>min de foco</Text>
      </View>
      <View style={st.barras} accessibilityLabel={`Minutos de foco nos últimos 7 dias: ${dias.join(', ')}`}>
        {dias.map((v, i) => {
          const d = new Date(hoje);
          d.setDate(hoje.getDate() - 6 + i);
          return (
            <View key={i} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
              <View style={st.barraTrilho}>
                <View dataSet={{ anim: 'barra' }} style={[st.barra, { height: `${Math.max(v ? 8 : 0, (v / max) * 100)}%`, animationDelay: `${0.35 + i * 0.05}s` }, i === 6 && { backgroundColor: web.indigo }]} />
              </View>
              <Text style={[st.barraDia, i === 6 && { color: web.tinta, fontWeight: '700' }]}>{DIA_CURTO[d.getDay()]}</Text>
            </View>
          );
        })}
      </View>
      <View style={{ marginTop: 18 }}>
        {linhas.map(([rotulo, valor]) => (
          <View key={rotulo} style={st.numeroLinha}>
            <Text style={st.numeroRotulo}>{rotulo}</Text>
            <Text style={st.numeroValor}>{valor}</Text>
          </View>
        ))}
      </View>
    </Folha>
  );
}

/* --------------------------------- Página --------------------------------- */

export default function VisaoGeralWeb({ nome, painel, metricas, hoje, aoConcluir, aoFocar, temDados, avisos = true }) {
  const primeiro = (nome || '').split(' ')[0];
  const agora = painel.atrasadas.length + painel.hoje.length;
  const atrasadas = painel.atrasadas.length;
  const [filtro, setFiltro] = useState('agora');
  const dificeis = [...painel.atrasadas, ...painel.hoje].filter((r) => r.conteudo?.dificuldade === 'dificil');
  const proximas = [...painel.futuras].sort((a, b) => a.data_prevista.localeCompare(b.data_prevista));
  const listaFiltrada = { atrasadas: painel.atrasadas, dificeis, proximas }[filtro];
  const apoio = !temDados
    ? 'Registre o que você estudou e o RevisãoTech monta sua agenda de revisões de 1, 7 e 30 dias.'
    : agora === 0
      ? 'Nenhuma revisão para hoje. Aproveite para registrar um estudo novo ou fazer um foco.'
      : `Você tem ${agora} ${agora > 1 ? 'revisões' : 'revisão'} para hoje${atrasadas ? `, ${atrasadas} ${atrasadas > 1 ? 'delas atrasadas' : 'atrasada'}` : ''}.`;

  return (
    <Pagina>
      <Topo
        contexto={dataPorExtenso()}
        titulo={`Olá, ${primeiro}.`}
        apoio={apoio}
        acoes={
          <>
            <Pressable
              onPress={() => router.push('/notificacoes')}
              accessibilityRole="button"
              accessibilityLabel={`Avisos${agora ? `: ${agora} revisões pendentes` : ''}`}
              style={({ hovered }) => [st.sino, hovered && { backgroundColor: web.indigoNevoa }]}
            >
              <Ionicons name="notifications-outline" size={21} color={web.tinta} />
              {avisos && agora ? (
                <View style={[st.sinoContagem, atrasadas && { backgroundColor: web.atraso }]}>
                  <Text style={st.sinoContagemTexto}>{agora > 9 ? '9+' : agora}</Text>
                </View>
              ) : null}
            </Pressable>
            <BotaoWeb titulo="Registrar estudo" icone="add" onPress={() => router.navigate('/materias')} />
          </>
        }
      />

      <Secao titulo="Agenda de revisões" direita={<Legenda />} tour="agenda">
        <Agenda dias={metricas?.agenda || []} />
      </Secao>

      <View style={st.colunas}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Secao
            titulo="Para revisar"
            style={{ marginTop: 40 }}
            tour="revisar"
            direita={
              <Segmentos
                rotulo="Filtrar revisões"
                valor={filtro}
                aoMudar={setFiltro}
                opcoes={[
                  { valor: 'agora', rotulo: `Agora (${agora})` },
                  { valor: 'atrasadas', rotulo: `Atrasadas (${painel.atrasadas.length})` },
                  { valor: 'dificeis', rotulo: `Difíceis (${dificeis.length})` },
                  { valor: 'proximas', rotulo: `Próximos 7 dias (${painel.futuras.length})` },
                ]}
              />
            }
          >
            {filtro !== 'agora' ? (
              listaFiltrada.length ? (
                <Grupo
                  titulo={{ atrasadas: 'Atrasadas', dificeis: 'Difíceis, para hoje ou atrasadas', proximas: 'Próximos 7 dias' }[filtro]}
                  cor={filtro === 'atrasadas' ? web.atraso : web.tinta}
                  itens={listaFiltrada}
                  hoje={hoje}
                  aoConcluir={aoConcluir}
                  aoFocar={aoFocar}
                />
              ) : (
                <Folha style={st.vazio}>
                  <Ionicons name={filtro === 'proximas' ? 'calendar-outline' : 'checkmark-done'} size={26} color={web.feito} />
                  <View style={{ flex: 1 }}>
                    <Text style={st.vazioTitulo}>{filtro === 'proximas' ? 'Nada marcado para os próximos 7 dias.' : 'Nenhuma revisão neste filtro.'}</Text>
                  </View>
                </Folha>
              )
            ) : agora === 0 ? (
              <Folha style={st.vazio}>
                <Ionicons name="checkmark-done" size={26} color={web.feito} />
                <View style={{ flex: 1 }}>
                  <Text style={st.vazioTitulo}>Tudo em dia.</Text>
                  <Text style={st.vazioTexto}>
                    {temDados ? 'As próximas revisões aparecem na agenda acima.' : 'Comece registrando uma matéria e o que você estudou nela.'}
                  </Text>
                </View>
                {!temDados ? <BotaoWeb titulo="Registrar estudo" icone="add" variante="secundario" onPress={() => router.navigate('/materias')} /> : null}
              </Folha>
            ) : (
              <>
                <Grupo titulo="Atrasadas" cor={web.atraso} itens={painel.atrasadas} hoje={hoje} aoConcluir={aoConcluir} aoFocar={aoFocar} />
                <Grupo titulo="Para hoje" cor={web.tinta} itens={painel.hoje} hoje={hoje} aoConcluir={aoConcluir} aoFocar={aoFocar} />
              </>
            )}
          </Secao>
        </View>
        <View style={st.lateral}>
          <View style={{ marginTop: 40 }}>
            <Foco />
            <Semana m={metricas} />
          </View>
        </View>
      </View>
    </Pagina>
  );
}

const st = StyleSheet.create({
  sino: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: web.linha, backgroundColor: web.papel },
  sinoContagem: { position: 'absolute', top: -6, right: -6, minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center', backgroundColor: web.indigo, borderWidth: 2, borderColor: web.fundo },
  sinoContagemTexto: { color: web.sobreIndigo, fontSize: 11, fontWeight: '800' },
  agenda: { flexDirection: 'row', overflow: 'hidden' },
  dia: { flex: 1, minWidth: 0, paddingVertical: 14, paddingHorizontal: 6, alignItems: 'center', minHeight: 132 },
  diaSeparador: { borderLeftWidth: 1, borderLeftColor: web.linha },
  diaHoje: { backgroundColor: web.indigo, borderLeftColor: web.indigo },
  diaSemana: { fontSize: 13, color: web.tintaSuave, fontWeight: '600' },
  diaNumero: { fontFamily: DISPLAY, fontSize: 26, fontWeight: '700', color: web.tinta, marginTop: 2, letterSpacing: -0.5 },
  diaMes: { fontSize: 11, color: web.tintaFraca, height: 14 },
  marcas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 4, marginTop: 12, maxWidth: 56 },
  marca: { width: 11, height: 11, borderRadius: 3 },
  mais: { fontSize: 11, color: web.tintaSuave, fontWeight: '700' },
  diaAtraso: { fontSize: 11, color: web.atraso, fontWeight: '700', marginTop: 'auto', paddingTop: 8, textAlign: 'center' },
  legendaTexto: { fontSize: 13, color: web.tintaSuave },

  colunas: { flexDirection: 'row', gap: 36, alignItems: 'flex-start' },
  lateral: { width: 340 },
  grupoTitulo: { fontSize: 14, fontWeight: '800', marginBottom: 8 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 18, paddingVertical: 14, paddingRight: 14, paddingLeft: 0 },
  linhaDivisor: { borderBottomWidth: 1, borderBottomColor: web.linha },
  linhaCor: { width: 4, alignSelf: 'stretch', borderRadius: 2, marginLeft: 12 },
  linhaTitulo: { fontSize: 16, fontWeight: '700', color: web.tinta },
  linhaMateria: { fontSize: 14, color: web.tintaSuave, marginTop: 2 },
  colRevisao: { width: 150, fontSize: 14, color: web.tintaSuave },
  colDif: { width: 76 },
  colPrazo: { width: 112, fontSize: 14, color: web.tintaSuave },
  colAcoes: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  vazio: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 22 },
  vazioTitulo: { fontSize: 17, fontWeight: '800', color: web.tinta },
  vazioTexto: { fontSize: 15, color: web.tintaSuave, marginTop: 2 },

  foco: { padding: 22 },
  focoModo: { fontSize: 14, fontWeight: '700', color: web.tintaSuave },
  link: { fontSize: 14, fontWeight: '700', color: web.indigo },
  focoTempo: { fontFamily: DISPLAY, fontSize: 64, lineHeight: 70, fontWeight: '700', color: web.tinta, letterSpacing: -2, marginTop: 6 },
  focoBarra: { height: 6, borderRadius: 3, backgroundColor: web.indigoNevoa, overflow: 'hidden', marginTop: 6 },
  focoBarraValor: { height: 6, backgroundColor: web.indigo },
  focoTopico: { fontSize: 14, color: web.tintaSuave, marginTop: 10 },

  colunaTitulo: { fontFamily: DISPLAY, fontSize: 21, fontWeight: '700', color: web.tinta },
  grande: { fontFamily: DISPLAY, fontSize: 40, fontWeight: '700', color: web.tinta, letterSpacing: -1 },
  grandeUnidade: { fontSize: 15, color: web.tintaSuave },
  variacao: { fontSize: 13, fontWeight: '700', marginLeft: 'auto' },
  barras: { flexDirection: 'row', gap: 8, height: 110, marginTop: 14 },
  barraTrilho: { flex: 1, width: '100%', justifyContent: 'flex-end', backgroundColor: web.trilho, borderRadius: 6, overflow: 'hidden' },
  barra: { width: '100%', backgroundColor: web.barra, borderRadius: 6 },
  barraDia: { fontSize: 12, color: web.tintaFraca },
  numeroLinha: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 11, borderTopWidth: 1, borderTopColor: web.linha },
  numeroRotulo: { fontSize: 15, color: web.tintaSuave },
  numeroValor: { fontFamily: DISPLAY, fontSize: 17, fontWeight: '700', color: web.tinta },
});
