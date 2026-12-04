/**
 * Pomodoro — versão web (desktop).
 * Esquerda: cronômetro grande, modos e controles.
 * Direita: escolha do tópico direto na tela e o foco de hoje.
 */
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { FOCOS_ATE_PAUSA_LONGA, usePomodoro } from '@/contexts/PomodoroContext';
import { formatarCronometro, hojeISO, paraDataISO } from '@/lib/datas';
import { listarTodosConteudos } from '@/services/conteudos';
import { listarSessoes } from '@/services/sessoes';
import { BotaoWeb, DISPLAY, Folha, Pagina, Secao, Segmentos, Topo, web } from './base';

function EscolhaTopico() {
  const p = usePomodoro();
  const [itens, setItens] = useState(null);
  // Recarrega sempre que a tela volta a aparecer (um tópico pode ter sido registrado em outra tela)
  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      listarTodosConteudos()
        .then((l) => ativo && setItens(l))
        .catch(() => ativo && setItens((atual) => atual || []));
      return () => {
        ativo = false;
      };
    }, [])
  );

  if (!itens) return <View style={{ padding: 24 }}><ActivityIndicator color={web.indigo} /></View>;
  if (!itens.length) {
    return (
      <View style={{ padding: 20 }}>
        <Text style={st.textoFraco}>Nenhum tópico registrado. Registre um estudo numa matéria para ligar o tempo de foco a ele.</Text>
        <BotaoWeb titulo="Ir para Matérias" variante="secundario" onPress={() => router.navigate('/materias')} style={{ marginTop: 12, alignSelf: 'flex-start' }} />
      </View>
    );
  }
  const grupos = itens.reduce((acc, c) => {
    const k = c.materia?.id || 'sem';
    (acc[k] ||= { materia: c.materia, itens: [] }).itens.push(c);
    return acc;
  }, {});
  return (
    <ScrollView style={{ maxHeight: 360 }}>
      {Object.values(grupos).map(({ materia, itens: lista }) => (
        <View key={materia?.id || 'sem'} style={{ paddingVertical: 6 }}>
          <View style={st.grupo}>
            <View style={[st.grupoCor, { backgroundColor: materia?.cor_hex || web.indigo }]} />
            <Text style={st.grupoNome}>{materia?.nome || 'Sem matéria'}</Text>
          </View>
          {lista.map((c) => {
            const ativo = p.conteudo?.id === c.id;
            return (
              <Pressable
                key={c.id}
                onPress={() => p.selecionarConteudo(ativo ? null : c)}
                accessibilityRole="radio"
                accessibilityLabel={c.titulo}
                accessibilityState={{ checked: ativo }}
                style={({ hovered }) => [st.opcao, hovered && { backgroundColor: web.hoverSuave }, ativo && { backgroundColor: web.indigoNevoa }]}
              >
                <View style={[st.radio, ativo && { borderColor: web.indigo }]}>{ativo ? <View style={st.radioPonto} /> : null}</View>
                <Text style={[st.opcaoTexto, ativo && { color: web.indigo, fontWeight: '700' }]} numberOfLines={1}>{c.titulo}</Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </ScrollView>
  );
}

function FocoDeHoje({ atualizarEm }) {
  const [sessoes, setSessoes] = useState([]);
  useFocusEffect(
    useCallback(() => {
      listarSessoes().then(setSessoes).catch(() => {});
    }, [atualizarEm])
  );
  const hoje = hojeISO();
  const deHoje = sessoes.filter((x) => paraDataISO(new Date(x.concluida_em)) === hoje);
  const minutos = deHoje.reduce((t, x) => t + x.minutos_focados, 0);
  return (
    <Folha style={{ paddingHorizontal: 18, paddingTop: 14, paddingBottom: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
        <Text style={st.grande}>{minutos}</Text>
        <Text style={st.unidade}>min de foco hoje, em {deHoje.length} {deHoje.length === 1 ? 'sessão' : 'sessões'}</Text>
      </View>
      {deHoje.slice(0, 5).map((x) => (
        <View key={x.id} style={st.sessao}>
          <View style={[st.grupoCor, { backgroundColor: x.conteudo?.materia?.cor_hex || web.indigo }]} />
          <Text style={st.sessaoTitulo} numberOfLines={1}>{x.conteudo?.titulo}</Text>
          <Text style={st.sessaoMin}>{x.minutos_focados} min</Text>
          <Text style={st.sessaoHora}>{new Date(x.concluida_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</Text>
        </View>
      ))}
    </Folha>
  );
}

export default function PomodoroWeb({ aoConfigurar }) {
  const p = usePomodoro();
  const rodando = p.status === 'rodando';
  const emFoco = p.modo === 'foco';
  const feitos = p.focosConcluidos % FOCOS_ATE_PAUSA_LONGA;
  const estado = p.salvando
    ? 'Salvando a sessão...'
    : rodando
      ? emFoco ? 'Focando' : 'Descansando'
      : p.status === 'pausado' ? 'Pausado' : emFoco ? 'Pronto para começar' : 'Hora da pausa';
  const corModo = emFoco ? web.indigo : web.pausa;

  return (
    <Pagina>
      <Topo
        titulo="Pomodoro"
        apoio="Blocos de foco com pausas curtas. O tempo de cada foco fica registrado no tópico escolhido."
        acoes={<BotaoWeb titulo="Ajustar tempos" icone="options-outline" variante="secundario" onPress={aoConfigurar} />}
      />
      <View style={st.colunas}>
        <Folha style={st.relogio} tour="relogio">
          <Segmentos
            rotulo="Modo do cronômetro"
            valor={p.modo}
            aoMudar={(m) => p.alternarModo(m)}
            opcoes={[
              { valor: 'foco', rotulo: `Foco ${p.config.foco} min` },
              { valor: 'curta', rotulo: `Pausa curta ${p.config.curta} min` },
              { valor: 'longa', rotulo: `Pausa longa ${p.config.longa} min` },
            ]}
          />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 40 }}>
            {rodando ? <View dataSet={{ anim: 'pulso' }} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: corModo }} /> : null}
            <Text style={[st.estado, { color: corModo }]}>{estado}</Text>
          </View>
          <Text style={st.tempo} accessibilityRole="timer" accessibilityLabel={`Tempo restante ${formatarCronometro(p.restanteMs)}`}>
            {formatarCronometro(p.restanteMs)}
          </Text>
          <View style={st.trilho}>
            <View dataSet={{ trilho: '1' }} style={[st.trilhoValor, { width: `${Math.round((p.progresso || 0) * 100)}%`, backgroundColor: corModo }]} />
          </View>
          <View style={st.ciclos} accessibilityLabel={`${feitos} de ${FOCOS_ATE_PAUSA_LONGA} focos até a pausa longa`}>
            {Array.from({ length: FOCOS_ATE_PAUSA_LONGA }).map((_, i) => (
              <View key={i} style={[st.ciclo, i < feitos && { backgroundColor: web.indigo, borderColor: web.indigo }]} />
            ))}
            <Text style={st.ciclosTexto}>{feitos} de {FOCOS_ATE_PAUSA_LONGA} focos até a pausa longa</Text>
          </View>
          <View style={st.controles}>
            <BotaoWeb
              titulo={rodando ? 'Pausar' : p.status === 'pausado' ? 'Continuar' : 'Iniciar'}
              icone={rodando ? 'pause' : 'play'}
              onPress={rodando ? p.pausar : p.iniciar}
              carregando={p.salvando}
              style={{ minWidth: 180, height: 50 }}
            />
            <BotaoWeb
              titulo="Recomeçar"
              icone="refresh"
              variante="secundario"
              onPress={p.resetar}
              desabilitado={p.status === 'parado' && p.progresso === 0}
              style={{ height: 50 }}
            />
          </View>
          {emFoco && !p.conteudo ? (
            <View style={st.aviso}>
              <Ionicons name="information-circle-outline" size={18} color={web.avisoIcone} />
              <Text style={st.avisoTexto}>Escolha um tópico ao lado para que este foco conte no seu histórico.</Text>
            </View>
          ) : null}
        </Folha>

        <View style={st.lateral}>
          <Secao titulo="O que você vai estudar">
            <Folha style={{ paddingVertical: 6, paddingHorizontal: 8 }}>
              <EscolhaTopico />
            </Folha>
          </Secao>
          <Secao titulo="Hoje" style={{ marginTop: 32 }}>
            <FocoDeHoje atualizarEm={p.minutosRegistrados} />
          </Secao>
        </View>
      </View>
    </Pagina>
  );
}

const st = StyleSheet.create({
  colunas: { flexDirection: 'row', gap: 36, alignItems: 'flex-start' },
  relogio: { flex: 1, minWidth: 0, paddingVertical: 36, paddingHorizontal: 40, alignItems: 'center' },
  estado: { fontSize: 17, fontWeight: '700' },
  tempo: { fontFamily: DISPLAY, fontSize: 150, lineHeight: 160, fontWeight: '700', color: web.tinta, letterSpacing: -3, marginTop: 4, fontVariant: ['tabular-nums'] },
  trilho: { width: '100%', maxWidth: 520, height: 8, borderRadius: 4, backgroundColor: web.trilho, overflow: 'hidden', marginTop: 10 },
  trilhoValor: { height: 8, borderRadius: 4 },
  ciclos: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 22 },
  ciclo: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: web.linhaForte },
  ciclosTexto: { fontSize: 14, color: web.tintaSuave, marginLeft: 6 },
  controles: { flexDirection: 'row', gap: 12, marginTop: 34 },
  aviso: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 26, backgroundColor: web.avisoFundo, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10 },
  avisoTexto: { fontSize: 14, color: web.avisoTexto },
  lateral: { width: 380 },
  grupo: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingTop: 8, paddingBottom: 4 },
  grupoCor: { width: 10, height: 10, borderRadius: 3 },
  grupoNome: { fontSize: 13, fontWeight: '700', color: web.tintaSuave },
  opcao: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 10, paddingVertical: 9, borderRadius: 8 },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: web.linhaForte, alignItems: 'center', justifyContent: 'center' },
  radioPonto: { width: 8, height: 8, borderRadius: 4, backgroundColor: web.indigo },
  opcaoTexto: { flex: 1, fontSize: 15, color: web.tinta },
  textoFraco: { fontSize: 15, color: web.tintaSuave, lineHeight: 21 },
  grande: { fontFamily: DISPLAY, fontSize: 40, fontWeight: '700', color: web.tinta, letterSpacing: -1 },
  unidade: { fontSize: 15, color: web.tintaSuave, flexShrink: 1 },
  sessao: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 11, borderTopWidth: 1, borderTopColor: web.linha },
  sessaoTitulo: { flex: 1, fontSize: 15, color: web.tinta },
  sessaoMin: { fontSize: 14, fontWeight: '700', color: web.tinta },
  sessaoHora: { fontSize: 13, color: web.tintaFraca, width: 44, textAlign: 'right' },
});
