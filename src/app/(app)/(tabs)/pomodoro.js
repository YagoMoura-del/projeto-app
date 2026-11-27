/**
 * Pomodoro configurável (RF08) vinculado a um tópico (RF09).
 * A lógica do tempo fica em contexts/PomodoroContext.js.
 */
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AnelTimer from '@/components/AnelTimer';
import {
  Avatar,
  Botao,
  BotaoIcone,
  Cabecalho,
  Cartao,
  Chip,
  Dica,
  EstadoErro,
  EstadoVazio,
  Folha,
  LinhaInterruptor,
  MiniBarras,
  Selo,
  Tela,
  useDesktop,
} from '@/components/ui';
import { Contador } from '@/components/campos';
import { useAuth } from '@/contexts/AuthContext';
import { FOCOS_ATE_PAUSA_LONGA, LIMITES, MODOS, usePomodoro } from '@/contexts/PomodoroContext';
import { useDados } from '@/hooks/useDados';
import { formatarCronometro } from '@/lib/datas';
import { mensagemDeErro } from '@/lib/erros';
import { listarTodosConteudos } from '@/services/conteudos';
import { carregarDashboard } from '@/services/dashboard';
import { cores, espaco, fonte, raio } from '@/theme';

/** 150 → { valor: '2h 30', unidade: 'min' } no estilo do mockup ("2h 30min"). */
function partesTempo(minutos) {
  const m = Math.round(minutos || 0);
  if (m < 60) return [`${m}`, 'min'];
  return [`${Math.floor(m / 60)}h ${m % 60}`, 'min'];
}

function SeletorConteudo({ visivel, aoFechar, aoEscolher, selecionadoId }) {
  const [estado, setEstado] = useState({ carregando: false, erro: null, itens: [] });

  async function carregar() {
    setEstado({ carregando: true, erro: null, itens: [] });
    try {
      setEstado({ carregando: false, erro: null, itens: await listarTodosConteudos() });
    } catch (e) {
      setEstado({ carregando: false, erro: mensagemDeErro(e), itens: [] });
    }
  }

  useEffect(() => {
    if (visivel) carregar();
  }, [visivel]);

  const grupos = estado.itens.reduce((acc, c) => {
    const chave = c.materia?.id || 'sem';
    (acc[chave] ||= { materia: c.materia, itens: [] }).itens.push(c);
    return acc;
  }, {});

  return (
    <Folha visivel={visivel} aoFechar={aoFechar} titulo="O que você vai estudar?">
      {estado.carregando ? (
        <View style={{ padding: espaco.xl }}><ActivityIndicator color={cores.primaria} /></View>
      ) : estado.erro ? (
        <EstadoErro mensagem={estado.erro} aoTentarNovamente={carregar} />
      ) : estado.itens.length === 0 ? (
        <EstadoVazio compacto icone="document-text-outline" titulo="Nenhum tópico registrado" mensagem="Registre tópicos dentro de uma matéria para vincular o tempo de foco." />
      ) : (
        Object.values(grupos).map(({ materia, itens }) => (
          <View key={materia?.id} style={{ marginBottom: espaco.lg }}>
            <View style={styles.grupoTopo}>
              <View style={[styles.ponto, { backgroundColor: materia?.cor_hex }]} />
              <Text style={styles.grupoNome}>{materia?.nome}</Text>
            </View>
            {itens.map((c) => {
              const ativo = c.id === selecionadoId;
              return (
                <Pressable
                  key={c.id}
                  onPress={() => aoEscolher(c)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: ativo }}
                  style={({ hovered }) => [styles.opcao, hovered && { backgroundColor: cores.fundo }, ativo && { backgroundColor: cores.primariaClara }]}
                >
                  <Text style={[styles.opcaoTexto, ativo && { color: cores.primaria }]} numberOfLines={1}>{c.titulo}</Text>
                  {ativo ? <Ionicons name="checkmark-circle" size={20} color={cores.primaria} /> : null}
                </Pressable>
              );
            })}
          </View>
        ))
      )}
    </Folha>
  );
}

function Configuracao({ visivel, aoFechar }) {
  const p = usePomodoro();
  const [rascunho, setRascunho] = useState(p.config);

  useEffect(() => {
    if (visivel) setRascunho({ foco: Math.max(5, p.config.foco), curta: p.config.curta, longa: Math.max(5, p.config.longa) });
  }, [visivel]);

  return (
    <Folha visivel={visivel} aoFechar={aoFechar} titulo="Configurações do Pomodoro">
      <Text style={styles.rotulo}>Modelos prontos</Text>
      <View style={styles.presets}>
        {p.presets.map((preset) => {
          const ativo = preset.id === p.config.id;
          return (
            <Pressable
              key={preset.id}
              onPress={() => {
                p.configurar(preset);
                aoFechar();
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected: ativo }}
              style={[styles.preset, ativo && styles.presetAtivo]}
            >
              <Text style={[styles.presetNome, ativo && { color: cores.primaria }]}>{preset.rotulo}</Text>
              <Text style={fonte.legenda}>{preset.foco}/{preset.curta}/{preset.longa} min</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={[styles.rotulo, { marginTop: espaco.lg }]}>Personalizado</Text>
      <Contador rotulo="Foco" valor={rascunho.foco} aoMudar={(foco) => setRascunho((r) => ({ ...r, foco }))} {...LIMITES.foco} />
      <Contador rotulo="Pausa curta" valor={rascunho.curta} aoMudar={(curta) => setRascunho((r) => ({ ...r, curta }))} {...LIMITES.curta} />
      <Contador rotulo="Pausa longa" valor={rascunho.longa} aoMudar={(longa) => setRascunho((r) => ({ ...r, longa }))} {...LIMITES.longa} />
      <Text style={[fonte.legenda, { marginTop: espaco.sm }]}>A pausa longa é sugerida a cada {FOCOS_ATE_PAUSA_LONGA} focos concluídos.</Text>
      <View style={styles.linhaSom}>
        <LinhaInterruptor
          icone="volume-high-outline"
          titulo="Alerta sonoro"
          descricao="Toca ao fim de cada foco e de cada pausa."
          valor={p.somAtivo}
          aoMudar={p.setSomAtivo}
          extra={<BotaoIcone icone="play-circle-outline" rotulo="Testar som" cor={cores.primaria} onPress={p.testarSom} />}
        />
      </View>
      <Botao
        titulo="Aplicar personalizado"
        icone="checkmark"
        onPress={() => {
          p.configurar({ id: 'personalizado', rotulo: 'Personalizado', ...rascunho });
          aoFechar();
        }}
      />
    </Folha>
  );
}

function PainelProgresso({ atualizarEm }) {
  const { dados, recarregar } = useDados(() => carregarDashboard(), []);
  useEffect(() => {
    if (atualizarEm) recarregar({ silencioso: true });
  }, [atualizarEm, recarregar]);
  const [hojeV, hojeU] = partesTempo(dados?.minutosHoje);
  const [semV, semU] = partesTempo(dados?.minutosSemana);
  const variacao = dados?.variacaoFocoSemana;
  const barras = dados?.ultimos7Dias ?? [0, 0, 0, 0, 0, 0, 0];
  return (
    <View style={{ gap: espaco.lg }}>
      <Text style={styles.tituloCartao}>Seu progresso</Text>
      <Cartao style={styles.progressoCartao}>
        <View style={{ flex: 1 }}>
          <Text style={styles.progressoRotulo}>Hoje</Text>
          <Text style={styles.progressoValor}>
            {hojeV}
            <Text style={styles.progressoUnidade}>{hojeU}</Text>
          </Text>
          <Text style={fonte.legenda}>Tempo de estudo</Text>
        </View>
        <MiniBarras valores={barras.slice(-4)} altura={56} largura={14} />
      </Cartao>
      <Cartao style={styles.progressoCartao}>
        <View style={{ flex: 1 }}>
          <Text style={styles.progressoRotulo}>Esta semana</Text>
          <Text style={styles.progressoValor}>
            {semV}
            <Text style={styles.progressoUnidade}>{semU}</Text>
          </Text>
          {variacao !== null && variacao !== undefined ? (
            <Text style={{ color: variacao >= 0 ? cores.sucesso : cores.perigo, fontWeight: '700', fontSize: 13 }}>
              {variacao >= 0 ? '↑' : '↓'} {Math.abs(variacao)}%
            </Text>
          ) : (
            <Text style={fonte.legenda}>Tempo líquido</Text>
          )}
        </View>
        <MiniBarras valores={barras} altura={56} largura={10} />
      </Cartao>
    </View>
  );
}

export default function Pomodoro() {
  const p = usePomodoro();
  const { nome } = useAuth();
  const desktop = useDesktop();
  const [escolhendo, setEscolhendo] = useState(false);
  const [configurando, setConfigurando] = useState(false);
  const rodando = p.status === 'rodando';
  const emFoco = p.modo === 'foco';
  const pausaAtual = p.modo === 'longa' ? 'longa' : 'curta';

  const textoEstado = p.salvando
    ? 'Salvando sessão...'
    : rodando
      ? emFoco ? 'Concentre-se' : 'Descanse'
      : p.status === 'pausado'
        ? 'Pausado'
        : emFoco ? 'Pronto para iniciar' : `Hora da ${MODOS[p.modo].rotulo.toLowerCase()}`;

  const chips = (
    <View style={styles.chips}>
      <Chip icone="flash" rotulo={`Foco ${p.config.foco}min`} ativo={emFoco} onPress={() => p.alternarModo('foco')} />
      <Chip icone="cafe" rotulo={`Pausa ${p.config[pausaAtual]}min`} ativo={!emFoco} onPress={() => p.alternarModo(pausaAtual)} />
    </View>
  );

  const conteudo = (
    <Pressable onPress={() => setEscolhendo(true)} accessibilityRole="button" accessibilityLabel="Escolher tópico para o foco" style={styles.conteudo}>
      <View style={[styles.conteudoPonto, { backgroundColor: p.conteudo?.materia?.cor_hex || cores.lavandaForte }]} />
      <Text style={styles.conteudoTexto} numberOfLines={1}>
        {p.conteudo ? p.conteudo.titulo : 'Escolha o que vai estudar'}
      </Text>
      {p.conteudo ? (
        <Pressable onPress={() => p.selecionarConteudo(null)} hitSlop={8} accessibilityRole="button" accessibilityLabel="Remover tópico">
          <Ionicons name="close-circle" size={18} color={cores.textoSuave} />
        </Pressable>
      ) : (
        <Ionicons name="chevron-down" size={16} color={cores.primaria} />
      )}
    </Pressable>
  );

  const anel = (
    <View style={{ alignItems: 'center', marginVertical: espaco.xl }}>
      <AnelTimer tamanho={desktop ? 250 : 270} traco={desktop ? 12 : 14} progresso={p.progresso} cor={emFoco ? cores.primaria : cores.pausa}>
        <Text style={styles.tempo} accessibilityRole="timer" accessibilityLabel={`Tempo restante ${formatarCronometro(p.restanteMs)}`}>
          {formatarCronometro(p.restanteMs)}
        </Text>
        <Text style={styles.estado}>{textoEstado}</Text>
      </AnelTimer>
      <View style={styles.ciclos} accessibilityLabel={`${p.focosConcluidos % FOCOS_ATE_PAUSA_LONGA} de ${FOCOS_ATE_PAUSA_LONGA} focos até a pausa longa`}>
        {Array.from({ length: FOCOS_ATE_PAUSA_LONGA }).map((_, i) => {
          const feitos = p.focosConcluidos % FOCOS_ATE_PAUSA_LONGA || (p.focosConcluidos > 0 && p.modo === 'longa' ? FOCOS_ATE_PAUSA_LONGA : 0);
          return <View key={i} style={[styles.cicloPonto, i < feitos && { backgroundColor: cores.primaria }]} />;
        })}
      </View>
    </View>
  );

  const principal = rodando ? (
    <Botao titulo="Pausar" icone="pause" grande onPress={p.pausar} style={{ flex: desktop ? 1 : undefined }} />
  ) : (
    <Botao titulo={p.status === 'pausado' ? 'Continuar' : 'Iniciar'} icone="play" grande onPress={p.iniciar} carregando={p.salvando} style={{ flex: desktop ? 1 : undefined }} />
  );

  const aviso = emFoco && !p.conteudo ? <Text style={styles.aviso}>Sem tópico vinculado, o tempo deste foco não será registrado.</Text> : null;

  const modais = (
    <>
      <SeletorConteudo
        visivel={escolhendo}
        aoFechar={() => setEscolhendo(false)}
        selecionadoId={p.conteudo?.id}
        aoEscolher={(c) => {
          p.selecionarConteudo(c);
          setEscolhendo(false);
        }}
      />
      <Configuracao visivel={configurando} aoFechar={() => setConfigurando(false)} />
    </>
  );

  if (desktop) {
    return (
      <Tela rolar>
        <Cabecalho
          titulo="Pomodoro"
          subtitulo="Concentre-se e estude com eficiência."
          direita={
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.md }}>
              <BotaoIcone icone="settings-outline" rotulo="Configurações do Pomodoro" cor={cores.texto} tamanho={22} onPress={() => setConfigurando(true)} />
              <Avatar nome={nome} tamanho={40} onPress={() => router.navigate('/perfil')} />
            </View>
          }
        />
        <View style={styles.linhaDesktop}>
          <Cartao style={{ flex: 1.5, padding: espaco.xl, alignItems: 'center' }}>
            {chips}
            <View style={{ marginTop: espaco.lg }}>{conteudo}</View>
            {anel}
            <View style={{ flexDirection: 'row', gap: espaco.md, width: '100%', maxWidth: 420 }}>
              {principal}
              <Botao titulo="Resetar" icone="refresh" variante="contorno" grande onPress={p.resetar} desabilitado={p.status === 'parado' && p.progresso === 0} style={{ flex: 1 }} />
            </View>
            {aviso}
          </Cartao>
          <View style={{ flex: 1 }}>
            <PainelProgresso atualizarEm={p.minutosRegistrados} />
          </View>
        </View>
        <Dica style={{ marginTop: espaco.xl }}>Dica: faça pausas regulares para manter o foco por mais tempo!</Dica>
        {modais}
      </Tela>
    );
  }

  return (
    <Tela rolar>
      <Cabecalho
        titulo="Pomodoro"
        centralizado
        voltar={() => (router.canGoBack() ? router.back() : router.navigate('/'))}
        direita={<BotaoIcone icone="settings" rotulo="Configurações do Pomodoro" cor={cores.primaria} tamanho={24} onPress={() => setConfigurando(true)} />}
      />
      <View style={{ alignItems: 'center' }}>
        {chips}
        <View style={{ marginTop: espaco.lg }}>{conteudo}</View>
      </View>
      {anel}
      {principal}
      <Botao titulo="Configurações" icone="settings" variante="neutro" grande onPress={() => setConfigurando(true)} style={{ marginTop: espaco.md }} />
      {aviso}
      <Dica style={{ marginTop: espaco.xl }}>Dica: mantenha o foco e faça pausas regulares!</Dica>
      {p.focosConcluidos > 0 ? (
        <View style={{ alignItems: 'center', marginTop: espaco.lg }}>
          <Selo icone="checkmark-circle" texto={`${p.focosConcluidos} foco${p.focosConcluidos > 1 ? 's' : ''} hoje`} cor={cores.sucesso} fundo={cores.sucessoClaro} />
        </View>
      ) : null}
      {modais}
    </Tela>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', gap: espaco.sm, backgroundColor: cores.superficie, padding: 5, borderRadius: raio.pilula, borderWidth: 1, borderColor: cores.borda },
  conteudo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm,
    maxWidth: 320,
    paddingHorizontal: espaco.lg,
    paddingVertical: 8,
    borderRadius: raio.pilula,
    backgroundColor: cores.primariaClara,
  },
  conteudoPonto: { width: 10, height: 10, borderRadius: 5 },
  conteudoTexto: { flexShrink: 1, fontSize: 14, fontWeight: '700', color: cores.primaria },
  tempo: { fontSize: 64, fontWeight: '800', letterSpacing: -2, color: cores.texto, fontVariant: ['tabular-nums'] },
  estado: { fontSize: 15, color: cores.textoSecundario, marginTop: 2, fontWeight: '600' },
  ciclos: { flexDirection: 'row', gap: 8, marginTop: espaco.lg },
  cicloPonto: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#E0DCF7' },
  aviso: { textAlign: 'center', color: cores.alerta, fontWeight: '600', marginTop: espaco.md, fontSize: 13 },
  linhaDesktop: { flexDirection: 'row', gap: espaco.xl, alignItems: 'flex-start' },
  tituloCartao: { fontSize: 18, fontWeight: '800', color: cores.texto },
  progressoCartao: { flexDirection: 'row', alignItems: 'flex-end', gap: espaco.lg },
  progressoRotulo: { fontSize: 14, fontWeight: '700', color: cores.textoSecundario },
  progressoValor: { fontSize: 28, fontWeight: '800', color: cores.texto, letterSpacing: -0.8, marginVertical: 2 },
  progressoUnidade: { fontSize: 16, fontWeight: '700' },
  rotulo: { fontSize: 14, fontWeight: '700', color: cores.texto, marginBottom: espaco.sm },
  presets: { flexDirection: 'row', gap: espaco.sm },
  preset: { flex: 1, borderWidth: 1.5, borderColor: cores.borda, backgroundColor: cores.superficie, borderRadius: raio.md, paddingVertical: espaco.md, alignItems: 'center' },
  presetAtivo: { borderColor: cores.primaria, backgroundColor: cores.primariaClara },
  presetNome: { fontWeight: '800', color: cores.texto, marginBottom: 2 },
  linhaSom: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: cores.borda, marginVertical: espaco.md },
  grupoTopo: { flexDirection: 'row', alignItems: 'center', gap: espaco.sm, marginBottom: espaco.xs },
  ponto: { width: 10, height: 10, borderRadius: 5 },
  grupoNome: { fontSize: 13, fontWeight: '800', color: cores.textoSecundario, textTransform: 'uppercase', letterSpacing: 0.5 },
  opcao: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, paddingHorizontal: espaco.md, borderRadius: raio.sm },
  opcaoTexto: { flex: 1, fontSize: 15, color: cores.texto, fontWeight: '600' },
});
