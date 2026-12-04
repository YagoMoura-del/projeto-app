/**
 * Conteúdos estudados de uma matéria (RF03, RF04): registrar, editar e
 * excluir. Cada conteúdo mostra suas 3 revisões (+1, +7, +30) e a situação
 * de cada uma (concluída, atrasada, hoje ou futura).
 */
import { useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  Botao,
  Cabecalho,
  BotaoIcone,
  Campo,
  Carregando,
  Cartao,
  EstadoErro,
  EstadoVazio,
  Folha,
  SeletorDificuldade,
  SeloDificuldade,
  Tela,
  useDesktop,
} from '@/components/ui';
import MateriaWeb from '@/components/web/MateriaWeb';
import { SeletorData } from '@/components/campos';
import { usePomodoro } from '@/contexts/PomodoroContext';
import { useToast } from '@/contexts/ToastContext';
import { useDados } from '@/hooks/useDados';
import { confirmar } from '@/lib/confirmar';
import { formatarDataCurta, hojeISO, paraDataBR } from '@/lib/datas';
import { mensagemDeErro } from '@/lib/erros';
import { descreverIntervalos, gerarAgenda, statusDaRevisao, validarDataEstudo } from '@/lib/revisao';
import { buscarMateria } from '@/services/materias';
import { atualizarConteudo, criarConteudo, excluirConteudo, listarConteudosDaMateria } from '@/services/conteudos';
import { cores, espaco, fonte, raio } from '@/theme';

const VISUAL_STATUS = {
  concluida: { cor: cores.sucesso, fundo: cores.sucessoClaro, icone: 'checkmark', rotulo: 'Feita' },
  atrasada: { cor: cores.perigo, fundo: cores.perigoClaro, icone: 'alert', rotulo: 'Atrasada' },
  hoje: { cor: cores.primaria, fundo: cores.primariaClara, icone: 'today', rotulo: 'Hoje' },
  futura: { cor: cores.textoSuave, fundo: cores.futura, icone: null, rotulo: '' },
};

/** Linha do tempo das 3 revisões do conteúdo. */
function AgendaRevisoes({ revisoes, hoje }) {
  return (
    <View style={styles.agenda}>
      {revisoes.map((r) => {
        const s = statusDaRevisao(r, hoje);
        const v = VISUAL_STATUS[s];
        return (
          <View
            key={r.numero}
            style={[styles.agendaItem, { backgroundColor: v.fundo }]}
            accessibilityLabel={`${r.numero}ª revisão, ${formatarDataCurta(r.data_prevista)}, ${s}`}
          >
            <View style={styles.agendaTopo}>
              <Text style={[styles.agendaDias, { color: v.cor }]}>+{r.intervalo_dias}d</Text>
              {v.icone ? <Ionicons name={v.icone} size={13} color={v.cor} /> : null}
            </View>
            <Text style={[styles.agendaData, { color: s === 'futura' ? cores.textoSecundario : v.cor }]}>
              {formatarDataCurta(r.data_prevista)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const formVazio = () => ({ id: null, titulo: '', dificuldade: 'medio', data_estudo: hojeISO() });

export default function MateriaDetalhe() {
  const { id } = useLocalSearchParams();
  const toast = useToast();
  const pomodoro = usePomodoro();
  const desktop = useDesktop();

  const { dados, setDados, carregando, atualizando, erro, recarregar, atualizar } = useDados(
    async () => {
      const [materia, conteudos] = await Promise.all([buscarMateria(id), listarConteudosDaMateria(id)]);
      return { materia, conteudos };
    },
    [id]
  );

  const [form, setForm] = useState(null);
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);

  const materia = dados?.materia;
  const conteudos = dados?.conteudos || [];
  const cor = materia?.cor_hex || cores.primaria;
  const hoje = hojeISO();

  const setConteudos = (fn) => setDados((d) => ({ ...d, conteudos: fn(d.conteudos) }));
  const abrirNovo = () => { setErros({}); setForm(formVazio()); };
  const abrirEdicao = (c) => { setErros({}); setForm({ id: c.id, titulo: c.titulo, dificuldade: c.dificuldade, data_estudo: c.data_estudo }); };

  async function salvar() {
    const e = {};
    const titulo = form.titulo.trim();
    if (!titulo) e.titulo = 'Descreva o que você estudou.';
    else if (titulo.length > 120) e.titulo = 'Use no máximo 120 caracteres.';
    const erroData = form.data_estudo === 'invalida' ? 'Essa data não existe.' : validarDataEstudo(form.data_estudo, hoje);
    if (erroData) e.data = erroData;
    setErros(e);
    if (Object.keys(e).length) return;

    setSalvando(true);
    try {
      if (form.id) {
        const c = await atualizarConteudo(form.id, form);
        setConteudos((lista) => lista.map((x) => (x.id === c.id ? c : x)));
        toast.sucesso('Tópico atualizado.');
      } else {
        const c = await criarConteudo({ ...form, materia_id: id, titulo });
        setConteudos((lista) => [c, ...lista]);
        const n = c.revisoes?.length || 3;
        toast.sucesso(`Estudo registrado! ${n} ${n === 1 ? 'revisão foi agendada' : 'revisões foram agendadas'}.`);
      }
      setForm(null);
    } catch (err) {
      toast.erro(mensagemDeErro(err, 'Não foi possível salvar o conteúdo.'));
    } finally {
      setSalvando(false);
    }
  }

  async function excluir(conteudo) {
    const ok = await confirmar({
      titulo: `Excluir "${conteudo.titulo}"?`,
      mensagem: 'As revisões agendadas, o histórico e o tempo de foco deste conteúdo também serão apagados.',
      textoConfirmar: 'Excluir',
      destrutivo: true,
    });
    if (!ok) return;
    try {
      await excluirConteudo(conteudo.id);
      setConteudos((lista) => lista.filter((c) => c.id !== conteudo.id));
      if (pomodoro.conteudo?.id === conteudo.id) pomodoro.selecionarConteudo(null);
      toast.sucesso('Tópico excluído.');
    } catch (err) {
      toast.erro(mensagemDeErro(err, 'Não foi possível excluir.'));
    }
  }

  // Sem histórico (link direto ou F5 na web), "voltar" leva para Matérias
  const voltar = () => (router.canGoBack() ? router.back() : router.replace('/materias'));

  if (carregando) {
    return (
      <Tela>
        <Cabecalho titulo="Matéria" voltar={voltar} />
        <Carregando mensagem="Carregando conteúdos..." />
      </Tela>
    );
  }
  if (erro || !materia) {
    return (
      <Tela>
        <Cabecalho titulo="Matéria" voltar={voltar} />
        {erro ? (
          <EstadoErro mensagem={erro} aoTentarNovamente={recarregar} />
        ) : (
          <EstadoVazio
            icone="help-circle-outline"
            titulo="Matéria não encontrada"
            mensagem="Ela pode ter sido excluída."
            acao={<Botao titulo="Voltar para Matérias" variante="secundario" onPress={() => router.replace('/materias')} />}
          />
        )}
      </Tela>
    );
  }

  const revisoesFeitas = conteudos.reduce((s, c) => s + c.revisoes.filter((r) => r.concluida_em).length, 0);
  const revisoesTotal = conteudos.length * 3;
  const previa = form && !form.id && form.data_estudo && form.data_estudo !== 'invalida' && !validarDataEstudo(form.data_estudo, hoje)
    ? gerarAgenda(form.data_estudo, materia?.revisoes || undefined)
    : null;

  const focar = (c) => {
    pomodoro.selecionarConteudo({ ...c, materia: { id: materia.id, nome: materia.nome, cor_hex: materia.cor_hex } });
    router.navigate('/pomodoro');
  };
  const Moldura = desktop ? View : Tela;

  return (
    <Moldura style={desktop ? { flex: 1 } : undefined}>
      {desktop ? (
        <MateriaWeb
          materia={materia}
          conteudos={conteudos}
          hoje={hoje}
          voltar={voltar}
          aoRegistrar={abrirNovo}
          aoEditar={abrirEdicao}
          aoExcluir={excluir}
          aoFocar={focar}
        />
      ) : (
      <FlatList
        data={conteudos}
        keyExtractor={(c) => c.id}
        refreshControl={<RefreshControl refreshing={atualizando} onRefresh={atualizar} tintColor={cor} />}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: espaco.xl }}
        ItemSeparatorComponent={() => <View style={{ height: espaco.md }} />}
        ListHeaderComponent={
          <View>
          <Cabecalho
            titulo="Tópicos estudados"
            voltar={voltar}
            direita={
              <BotaoIcone
                icone="settings-outline"
                rotulo="Editar matéria"
                cor={cores.primaria}
                tamanho={22}
                onPress={() => router.push({ pathname: '/materia/nova', params: { editar: materia.id } })}
              />
            }
          />
          <View style={[styles.topo, { backgroundColor: cor }]}>
            <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 170 }}>
              <Text style={styles.topoTitulo} numberOfLines={2}>{materia.nome}</Text>
              <Text style={styles.topoInfo}>
                {conteudos.length} tópico{conteudos.length === 1 ? '' : 's'}, {revisoesFeitas}/{revisoesTotal} revisões feitas
              </Text>
              <Text style={[styles.topoInfo, { fontSize: 13, marginTop: 2 }]}>Revisões em {descreverIntervalos(materia.revisoes)}</Text>
            </View>
            {conteudos.length > 0 ? (
              <Botao titulo="Registrar" icone="add" compacto corFundo="rgba(255,255,255,0.22)" onPress={abrirNovo} />
            ) : null}
          </View>
          </View>
        }
        ListEmptyComponent={
          <EstadoVazio
            icone="document-text-outline"
            titulo="Nenhum tópico registrado"
            mensagem={`Registre o que você estudou. As revisões serão agendadas para ${descreverIntervalos(materia.revisoes)} depois da data do estudo.`}
            acao={<Botao titulo="Registrar estudo" icone="add" onPress={abrirNovo} />}
          />
        }
        renderItem={({ item }) => (
          <Cartao>
            <View style={styles.linha}>
              <Text style={styles.titulo}>{item.titulo}</Text>
              <BotaoIcone icone="timer-outline" rotulo={`Estudar ${item.titulo} com o Pomodoro`} cor={cores.primaria} onPress={() => focar(item)} />
              <BotaoIcone icone="create-outline" rotulo={`Editar ${item.titulo}`} onPress={() => abrirEdicao(item)} />
              <BotaoIcone icone="trash-outline" rotulo={`Excluir ${item.titulo}`} cor={cores.perigo} onPress={() => excluir(item)} />
            </View>
            <View style={styles.meta}>
              <SeloDificuldade dificuldade={item.dificuldade} />
              <View style={styles.metaData}>
                <Ionicons name="book-outline" size={13} color={cores.textoSuave} />
                <Text style={fonte.legenda}>Estudado em {paraDataBR(item.data_estudo)}</Text>
              </View>
            </View>
            <AgendaRevisoes revisoes={item.revisoes} hoje={hoje} />
          </Cartao>
        )}
      />
      )}

      <Folha visivel={!!form} aoFechar={() => !salvando && setForm(null)} titulo={form?.id ? 'Editar tópico' : 'Registrar estudo'}>
        {form ? (
          <View>
            <Campo
              rotulo="O que você estudou?"
              placeholder="Ex.: Normalização (1FN, 2FN, 3FN)"
              value={form.titulo}
              onChangeText={(titulo) => { setForm((f) => ({ ...f, titulo })); setErros((e) => ({ ...e, titulo: null })); }}
              erro={erros.titulo}
              maxLength={120}
              autoFocus
            />
            <Text style={styles.rotulo}>Quando você estudou?</Text>
            <SeletorData
              valor={form.data_estudo === 'invalida' ? null : form.data_estudo}
              aoMudar={(data_estudo) => { setForm((f) => ({ ...f, data_estudo })); setErros((e) => ({ ...e, data: null })); }}
              erro={erros.data}
            />
            <Text style={styles.rotulo}>Nível de dificuldade</Text>
            <SeletorDificuldade valor={form.dificuldade} aoMudar={(dificuldade) => setForm((f) => ({ ...f, dificuldade }))} />

            {previa ? (
              <View style={styles.previa}>
                <Text style={styles.previaTitulo}>Revisões que serão agendadas</Text>
                <View style={styles.previaLinha}>
                  {previa.map((r) => (
                    <View key={r.numero} style={styles.previaItem}>
                      <Text style={styles.previaDias}>+{r.intervalo_dias} dia{r.intervalo_dias > 1 ? 's' : ''}</Text>
                      <Text style={styles.previaData}>{formatarDataCurta(r.data_prevista)}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : form.id ? (
              <View style={[styles.previa, { backgroundColor: cores.alertaClaro }]}>
                <Text style={[styles.previaTitulo, { color: cores.avisoTexto, marginBottom: 0 }]}>
                  Se você mudar a data, as revisões ainda pendentes são reagendadas. As já feitas continuam no histórico.
                </Text>
              </View>
            ) : (
              <View style={{ height: espaco.lg }} />
            )}

            <Botao titulo={form.id ? 'Salvar alterações' : 'Registrar e agendar revisões'} icone="checkmark" onPress={salvar} carregando={salvando} />
          </View>
        ) : null}
      </Folha>
    </Moldura>
  );
}

const styles = StyleSheet.create({
  topo: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: espaco.md, borderRadius: raio.lg, padding: espaco.xl, marginBottom: espaco.lg },
  topoTitulo: { fontSize: 24, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.4 },
  topoInfo: { color: 'rgba(255,255,255,0.88)', marginTop: 4, fontWeight: '600' },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espaco.xs },
  titulo: { flex: 1, fontSize: 17, fontWeight: '700', color: cores.texto },
  meta: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, flexWrap: 'wrap', marginTop: espaco.sm },
  metaData: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  agenda: { flexDirection: 'row', gap: espaco.sm, marginTop: espaco.md },
  agendaItem: { flex: 1, borderRadius: raio.sm, paddingVertical: espaco.sm, paddingHorizontal: espaco.md },
  agendaTopo: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  agendaDias: { fontSize: 12, fontWeight: '800' },
  agendaData: { fontSize: 14, fontWeight: '700', marginTop: 2 },
  rotulo: { fontSize: 14, fontWeight: '600', color: cores.textoSecundario, marginBottom: 8 },
  previa: { backgroundColor: cores.primariaClara, padding: espaco.md, borderRadius: raio.md, marginVertical: espaco.lg },
  previaTitulo: { color: cores.primariaEscura, fontWeight: '700', marginBottom: espaco.sm, fontSize: 13 },
  previaLinha: { flexDirection: 'row', gap: espaco.sm },
  previaItem: { flex: 1, backgroundColor: cores.superficie, borderRadius: raio.sm, padding: espaco.sm, alignItems: 'center' },
  previaDias: { fontSize: 12, fontWeight: '700', color: cores.textoSuave },
  previaData: { fontSize: 15, fontWeight: '800', color: cores.primariaEscura },
});
