/**
 * Visão geral (tela inicial): indicadores, fila de revisão com filtros
 * (RF06), conclusão de revisão (RF07) e — no desktop — cartões de
 * Pomodoro e de progresso.
 */
import { useEffect, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AnelTimer from '@/components/AnelTimer';
import VisaoGeralWeb from '@/components/web/VisaoGeralWeb';
import {
  Avatar,
  BarraProgresso,
  Botao,
  Carregando,
  Cartao,
  CartaoIndicador,
  Chip,
  Dica,
  EstadoErro,
  EstadoVazio,
  Folha,
  MiniBarras,
  Selo,
  SeloDificuldade,
  Tela,
  TituloSecao,
  useDesktop,
} from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { usePomodoro } from '@/contexts/PomodoroContext';
import { usePreferencias } from '@/contexts/PreferenciasContext';
import { useToast } from '@/contexts/ToastContext';
import { useDados } from '@/hooks/useDados';
import { diferencaEmDias, formatarCronometro, formatarDataCurta, hojeISO } from '@/lib/datas';
import { mensagemDeErro } from '@/lib/erros';
import { mascote } from '@/lib/mascote';
import { AgendaCelular, FocoESemana } from '@/components/InicioCelular';
import { separarPainel } from '@/lib/revisao';
import { carregarDashboard } from '@/services/dashboard';
import { concluirRevisao, desfazerConclusao, listarRevisoesPendentes } from '@/services/revisoes';
import { cores, espaco, fonte } from '@/theme';

function textoIntervalo(r) {
  return `Revisão de ${r.intervalo_dias} dia${r.intervalo_dias > 1 ? 's' : ''}`;
}

/** Um item da fila: barra com a cor da matéria, título, subtítulo e selos. */
function ItemFila({ revisao, hoje, onPress }) {
  const materia = revisao.conteudo?.materia;
  const atraso = diferencaEmDias(revisao.data_prevista, hoje);
  const futura = revisao.data_prevista > hoje;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${revisao.conteudo?.titulo}, ${materia?.nome}`}
      style={({ hovered, pressed }) => [styles.item, hovered && { backgroundColor: cores.hover }, pressed && { opacity: 0.85 }]}
    >
      <View style={[styles.itemBarra, { backgroundColor: materia?.cor_hex || cores.primaria }]} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.itemTitulo} numberOfLines={1}>{revisao.conteudo?.titulo}</Text>
        <Text style={styles.itemSub} numberOfLines={1}>
          {materia?.nome} • {textoIntervalo(revisao)}
        </Text>
      </View>
      <View style={styles.itemSelos}>
        {atraso > 0 ? (
          <Selo texto={`Atrasada • ${atraso}d`} cor={cores.perigo} fundo={cores.perigoClaro} />
        ) : futura ? (
          <Selo texto={formatarDataCurta(revisao.data_prevista)} cor={cores.primaria} fundo={cores.primariaClara} />
        ) : null}
        <SeloDificuldade dificuldade={revisao.conteudo?.dificuldade} />
      </View>
    </Pressable>
  );
}

function CartaoPomodoro() {
  const p = usePomodoro();
  const rodando = p.status === 'rodando';
  return (
    <Cartao style={styles.cartaoLateral}>
      <Text style={styles.cartaoTitulo}>Pomodoro</Text>
      <View style={{ alignItems: 'center', marginVertical: espaco.md }}>
        <AnelTimer tamanho={168} traco={10} progresso={p.progresso}>
          <Text style={styles.miniTempo}>{formatarCronometro(p.restanteMs)}</Text>
          <Text style={fonte.legenda}>{rodando ? (p.modo === 'foco' ? 'Focando...' : 'Pausa') : 'Pronto para iniciar'}</Text>
        </AnelTimer>
      </View>
      {rodando ? (
        <Botao titulo="Pausar" icone="pause" compacto onPress={p.pausar} />
      ) : (
        <Botao titulo={p.status === 'pausado' ? 'Continuar' : 'Iniciar foco'} icone="play" compacto onPress={p.iniciar} />
      )}
      <Botao titulo="Configurações" icone="settings" variante="neutro" compacto onPress={() => router.navigate('/pomodoro')} style={{ marginTop: espaco.sm }} />
      <Dica style={{ marginTop: espaco.md, padding: espaco.md }}>Dica: mantenha o foco e faça pausas regulares!</Dica>
    </Cartao>
  );
}

function CartaoProgresso({ metricas }) {
  const pct = metricas?.retencao ?? metricas?.revisoes.taxaConclusao ?? 0;
  return (
    <Cartao style={styles.cartaoLateral}>
      <Text style={styles.cartaoTitulo}>Seu progresso</Text>
      <Text style={styles.progressoPct}>{pct}%</Text>
      <BarraProgresso valor={pct / 100} altura={10} />
      <Text style={[fonte.legenda, { marginTop: 6 }]}>Revisões feitas no prazo</Text>
      <View style={{ flex: 1, justifyContent: 'flex-end', marginTop: espaco.xl }}>
        <MiniBarras valores={metricas?.ultimos7Dias ?? [0, 0, 0, 0, 0, 0, 0]} altura={110} largura={18} />
        <Text style={[fonte.legenda, { marginTop: 6 }]}>Minutos de foco · últimos 7 dias</Text>
      </View>
    </Cartao>
  );
}

export default function VisaoGeral() {
  const { nome, usuario, foto } = useAuth();
  const toast = useToast();
  const pomodoro = usePomodoro();
  const desktop = useDesktop();
  const { avisos } = usePreferencias();
  const { dados, setDados, carregando, atualizando, erro, recarregar, atualizar } = useDados(async () => {
    const [pendentes, metricas] = await Promise.all([listarRevisoesPendentes(), carregarDashboard()]);
    return { pendentes, metricas };
  }, []);

  const [filtro, setFiltro] = useState('todas');
  const [selecionada, setSelecionada] = useState(null);
  const [concluindo, setConcluindo] = useState(false);

  const hoje = hojeISO();
  const painel = useMemo(() => separarPainel(dados?.pendentes || [], hoje), [dados, hoje]);
  const agora = [...painel.atrasadas, ...painel.hoje];
  const dificeis = agora.filter((r) => r.conteudo?.dificuldade === 'dificil');
  const listas = { todas: agora, atrasadas: painel.atrasadas, dificil: dificeis, proximas: painel.futuras };
  const lista = listas[filtro];
  const m = dados?.metricas;

  // Ao abrir: a Revi comenta o dia (atrasadas, revisões de hoje ou tudo em dia)
  const carregou = !!dados;
  useEffect(() => {
    if (carregou) mascote.comentarPainel({ atrasadas: painel.atrasadas.length, hoje: painel.hoje.length, nome });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [carregou]);

  // Conquista nova desde a última visita? A Revi mostra a medalha
  const conquistasOk = (dados?.metricas?.conquistas || []).filter((c) => c.ok).length;
  useEffect(() => {
    if (carregou) mascote.verificarConquistas(usuario?.id, dados?.metricas?.conquistas);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [carregou, conquistasOk, usuario?.id]);

  const setPendentes = (fn) => setDados((d) => ({ ...d, pendentes: fn(d.pendentes) }));

  async function concluir(revisao) {
    setConcluindo(true);
    try {
      await concluirRevisao(revisao.id);
      setPendentes((l) => l.filter((r) => r.id !== revisao.id)); // RN06: sai da fila
      setSelecionada(null);
      toast.sucesso(`${revisao.numero}ª revisão de "${revisao.conteudo.titulo}" concluída!`, {
        acao: {
          rotulo: 'Desfazer',
          aoTocar: async () => {
            try {
              await desfazerConclusao(revisao.id);
              setPendentes((l) => (l.some((r) => r.id === revisao.id) ? l : [...l, revisao]));
              recarregar({ silencioso: true }); // atualiza também os números (revisões concluídas, progresso)
            } catch (e) {
              toast.erro(mensagemDeErro(e, 'Não foi possível desfazer.'));
            }
          },
        },
      });
      recarregar({ silencioso: true });
      // Era a última revisão de hoje? A Revi comemora
      if (agora.filter((r) => r.id !== revisao.id).length === 0) {
        mascote.reagir('animada', 'Zerou as revisões de hoje! Que orgulho! Amanhã tem mais.');
      }
    } catch (e) {
      toast.erro(mensagemDeErro(e, 'Não foi possível concluir a revisão.'));
    } finally {
      setConcluindo(false);
    }
  }

  function focar(revisao) {
    setSelecionada(null);
    pomodoro.selecionarConteudo({ ...revisao.conteudo });
    router.navigate('/pomodoro');
  }

  if (carregando) return <Tela><Carregando mensagem="Montando sua visão geral..." /></Tela>;
  if (erro) return <Tela><EstadoErro mensagem={erro} aoTentarNovamente={recarregar} /></Tela>;

  if (desktop) {
    return (
      <VisaoGeralWeb
        nome={nome}
        painel={painel}
        metricas={m}
        hoje={hoje}
        aoConcluir={concluir}
        aoFocar={focar}
        avisos={avisos}
        temDados={(dados?.pendentes || []).length > 0 || (m?.totalConteudos ?? 0) > 0}
      />
    );
  }

  const primeiroNome = nome.split(' ')[0];
  const atrasadas = painel.atrasadas.length;
  const variacao = m?.variacaoFocoSemana;

  const cabecalho = (
    <View style={styles.cabecalho}>
      <View style={{ flex: 1 }}>
        <Text style={fonte.titulo}>Olá, {primeiroNome}!</Text>
        <Text style={styles.cabecalhoSub}>Vamos estudar hoje?</Text>
      </View>
      <Pressable onPress={() => router.push('/notificacoes')} accessibilityRole="button" accessibilityLabel={`Abrir avisos${atrasadas ? `: ${atrasadas} revisões atrasadas` : ''}`} hitSlop={8} style={styles.sino}>
        <Ionicons name="notifications-outline" size={26} color={cores.texto} />
        {avisos && atrasadas > 0 ? <View style={styles.sinoPonto} /> : null}
      </Pressable>
      <Avatar nome={nome} foto={foto} tamanho={desktop ? 40 : 44} onPress={() => router.navigate('/perfil')} />
    </View>
  );

  const indicadores = (
    <View style={styles.indicadores}>
      <CartaoIndicador
        compacto={!desktop}
        icone="calendar"
        rotulo="Pendentes hoje"
        valor={agora.length}
        detalhe={atrasadas > 0 ? <Selo texto={`${atrasadas} atrasada${atrasadas > 1 ? 's' : ''}`} cor={cores.perigo} fundo={cores.perigoClaro} /> : null}
      />
      <CartaoIndicador
        compacto={!desktop}
        icone="time"
        rotulo="Foco na semana"
        valor={m?.minutosSemana ?? 0}
        unidade="min"
        detalhe={variacao !== null && variacao !== undefined ? (
          <Selo texto={`${variacao >= 0 ? '↑' : '↓'} ${variacao >= 0 ? '+' : ''}${variacao}%`} cor={variacao >= 0 ? cores.sucesso : cores.perigo} fundo={variacao >= 0 ? cores.sucessoClaro : cores.perigoClaro} />
        ) : null}
      />
      {desktop ? (
        <CartaoIndicador icone="checkmark-circle" corIcone={cores.sucesso} fundoIcone={cores.sucessoClaro} rotulo="Revisões concluídas" valor={m?.revisoes.concluidas ?? 0} />
      ) : null}
    </View>
  );

  const fila = (
    <View style={desktop ? [styles.cartaoFila] : null}>
      <TituloSecao
        titulo="Fila de revisão"
        acao={!desktop ? 'Ver todas' : undefined}
        aoTocarAcao={() => setFiltro('todas')}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Chip rotulo={`Todas (${agora.length})`} ativo={filtro === 'todas'} onPress={() => setFiltro('todas')} />
        <Chip rotulo={`Atrasadas (${painel.atrasadas.length})`} ativo={filtro === 'atrasadas'} onPress={() => setFiltro('atrasadas')} />
        <Chip rotulo={`Difícil (${dificeis.length})`} ativo={filtro === 'dificil'} onPress={() => setFiltro('dificil')} />
        <Chip rotulo={`Próximas (${painel.futuras.length})`} ativo={filtro === 'proximas'} onPress={() => setFiltro('proximas')} />
      </ScrollView>
      <Cartao style={styles.listaCartao}>
        {lista.length === 0 ? (
          <EstadoVazio
            compacto
            icone={filtro === 'proximas' ? 'calendar-outline' : 'checkmark-done-outline'}
            titulo={filtro === 'proximas' ? 'Nada agendado para os próximos 7 dias' : 'Tudo em dia por aqui!'}
            mensagem={
              (dados?.pendentes || []).length === 0
                ? 'Registre o que você estudou e o RevisãoTech agenda as revisões de 1, 7 e 30 dias.'
                : 'Nenhuma revisão neste filtro.'
            }
          />
        ) : (
          lista.map((r, i) => (
            <View key={r.id}>
              {i > 0 ? <View style={styles.separador} /> : null}
              <ItemFila revisao={r} hoje={hoje} onPress={() => setSelecionada(r)} />
            </View>
          ))
        )}
      </Cartao>
      {(dados?.pendentes || []).length === 0 ? (
        <Botao titulo="Registrar o que estudei" icone="add" onPress={() => router.navigate({ pathname: '/materias', params: { registrar: '1' } })} style={{ marginTop: espaco.md }} />
      ) : (
        <Botao titulo="Ver todas as matérias" iconeDireita="arrow-forward" onPress={() => router.navigate('/materias')} style={{ marginTop: espaco.md }} />
      )}
    </View>
  );

  return (
    <Tela rolar refreshControl={<RefreshControl refreshing={atualizando} onRefresh={atualizar} tintColor={cores.primaria} />}>
      {cabecalho}
      {indicadores}
      {desktop ? (
        <View style={styles.linhaDesktop}>
          <View style={{ flex: 1.55 }}>{fila}</View>
          <View style={{ flex: 0.8 }}>
            <CartaoPomodoro />
          </View>
          <View style={{ flex: 0.8 }}>
            <CartaoProgresso metricas={m} />
          </View>
        </View>
      ) : (
        <>
          <View style={{ marginTop: espaco.xl }}>{fila}</View>
          <AgendaCelular dias={m?.agenda || []} />
          <FocoESemana m={m} />
        </>
      )}

      <Folha visivel={!!selecionada} aoFechar={() => !concluindo && setSelecionada(null)} titulo="Revisão">
        {selecionada ? (
          <View>
            <View style={styles.folhaTopo}>
              <View style={[styles.itemBarra, { backgroundColor: selecionada.conteudo?.materia?.cor_hex, height: 44 }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.folhaTitulo}>{selecionada.conteudo?.titulo}</Text>
                <Text style={styles.itemSub}>
                  {selecionada.conteudo?.materia?.nome} • {selecionada.numero}ª revisão ({textoIntervalo(selecionada).toLowerCase()})
                </Text>
              </View>
              <SeloDificuldade dificuldade={selecionada.conteudo?.dificuldade} />
            </View>
            <Text style={[fonte.legenda, { marginBottom: espaco.lg }]}>
              Prevista para {formatarDataCurta(selecionada.data_prevista)}
              {selecionada.data_prevista < hoje ? ` · atrasada há ${diferencaEmDias(selecionada.data_prevista, hoje)} dia(s)` : ''}
            </Text>
            {selecionada.data_prevista <= hoje ? (
              <Botao titulo="Concluir revisão" icone="checkmark-circle" onPress={() => concluir(selecionada)} carregando={concluindo} />
            ) : (
              <Text style={[fonte.legenda, { textAlign: 'center', marginBottom: espaco.md }]}>Esta revisão ainda não venceu.</Text>
            )}
            <Botao titulo="Estudar com Pomodoro" icone="timer-outline" variante="contorno" onPress={() => focar(selecionada)} style={{ marginTop: espaco.sm }} />
            <Botao
              titulo="Abrir matéria"
              variante="fantasma"
              iconeDireita="arrow-forward"
              onPress={() => {
                const id = selecionada.conteudo?.materia?.id;
                setSelecionada(null);
                router.push({ pathname: '/materia/[id]', params: { id } });
              }}
              style={{ marginTop: espaco.xs }}
            />
          </View>
        ) : null}
      </Folha>
    </Tela>
  );
}

const styles = StyleSheet.create({
  cabecalho: { flexDirection: 'row', alignItems: 'center', gap: espaco.lg, marginBottom: espaco.xl },
  cabecalhoSub: { fontSize: 16, color: cores.textoSecundario, marginTop: 2 },
  sino: { padding: 4 },
  sinoPonto: { position: 'absolute', top: 4, right: 5, width: 9, height: 9, borderRadius: 5, backgroundColor: cores.perigo, borderWidth: 2, borderColor: cores.fundo },
  indicadores: { flexDirection: 'row', gap: espaco.lg, flexWrap: 'wrap' },
  linhaDesktop: { flexDirection: 'row', gap: espaco.xl, marginTop: espaco.xl, alignItems: 'stretch' },
  cartaoFila: {},
  chips: { gap: espaco.sm, paddingBottom: espaco.md },
  listaCartao: { padding: 0, overflow: 'hidden' },
  separador: { height: 1, backgroundColor: cores.separador, marginHorizontal: espaco.lg },
  item: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, paddingVertical: 14, paddingHorizontal: espaco.lg },
  itemBarra: { width: 5, height: 38, borderRadius: 3 },
  itemTitulo: { fontSize: 16, fontWeight: '700', color: cores.texto },
  itemSub: { fontSize: 13, color: cores.textoSuave, marginTop: 2 },
  itemSelos: { alignItems: 'flex-end', gap: 4 },
  cartaoLateral: { flex: 1, padding: espaco.lg },
  cartaoTitulo: { fontSize: 17, fontWeight: '800', color: cores.texto },
  miniTempo: { fontSize: 36, fontWeight: '800', color: cores.texto, letterSpacing: -1, fontVariant: ['tabular-nums'] },
  progressoPct: { fontSize: 30, fontWeight: '800', color: cores.texto, textAlign: 'right', marginTop: espaco.md, marginBottom: espaco.sm },
  folhaTopo: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, marginBottom: espaco.md },
  folhaTitulo: { fontSize: 18, fontWeight: '800', color: cores.texto },
});
