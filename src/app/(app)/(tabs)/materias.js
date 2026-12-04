/**
 * Matérias e tópicos — CRUD de matérias (RF02), alerta de exclusão em
 * cascata (RN08) e, no desktop, registro rápido de conteúdo (RF03/RF04).
 */
import { useEffect, useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  BarraProgresso,
  Botao,
  BotaoIcone,
  Campo,
  Carregando,
  Cartao,
  EstadoErro,
  EstadoVazio,
  Folha,
  Seletor,
  SeloDificuldade,
  Tela,
  useDesktop,
} from '@/components/ui';
import { SeletorData } from '@/components/campos';
import MateriasWeb from '@/components/web/MateriasWeb';
import { useToast } from '@/contexts/ToastContext';
import { useDados } from '@/hooks/useDados';
import { confirmar } from '@/lib/confirmar';
import { formatarDataCurta, hojeISO } from '@/lib/datas';
import { mensagemDeErro } from '@/lib/erros';
import { DIFICULDADES, LISTA_DIFICULDADES, validarDataEstudo } from '@/lib/revisao';
import { criarConteudo } from '@/services/conteudos';
import { excluirMateria, listarMaterias } from '@/services/materias';
import { cores, espaco, fonte, raio } from '@/theme';

function resumo(m) {
  const t = `${m.total_conteudos} tópico${m.total_conteudos === 1 ? '' : 's'}`;
  const r = `${m.revisoes_hoje} revis${m.revisoes_hoje === 1 ? 'ão' : 'ões'} hoje`;
  return `${t} • ${r}`;
}

function ItemMateria({ materia, desktop, aoExcluir }) {
  const abrir = () => router.push({ pathname: '/materia/[id]', params: { id: materia.id } });
  return (
    <Pressable
      onPress={abrir}
      accessibilityRole="button"
      accessibilityLabel={`Abrir ${materia.nome}`}
      style={({ hovered, pressed }) => [styles.item, hovered && { borderColor: cores.lavandaForte }, pressed && { opacity: 0.9 }]}
    >
      <View style={[styles.itemBarra, { backgroundColor: materia.cor_hex }]} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.itemNome} numberOfLines={1}>{materia.nome}</Text>
        <Text style={styles.itemResumo} numberOfLines={1}>{resumo(materia)}</Text>
        {materia.revisoes_total ? (
          <View style={styles.itemProgresso}>
            <View style={{ flex: 1 }}>
              <BarraProgresso valor={materia.revisoes_feitas / materia.revisoes_total} cor={materia.cor_hex} altura={5} />
            </View>
            <Text style={styles.itemProgressoTexto}>
              {materia.revisoes_feitas}/{materia.revisoes_total} feitas
              {materia.revisoes_atrasadas ? `, ${materia.revisoes_atrasadas} atrasada${materia.revisoes_atrasadas > 1 ? 's' : ''}` : ''}
            </Text>
          </View>
        ) : null}
        {materia.proxima_revisao ? <Text style={styles.itemProxima}>Próxima revisão em {formatarDataCurta(materia.proxima_revisao)}</Text> : null}
      </View>
      <BotaoIcone icone="pencil" rotulo={`Editar ${materia.nome}`} cor={cores.primaria} tamanho={18} onPress={() => router.push({ pathname: '/materia/nova', params: { editar: materia.id } })} />
      {desktop && materia.dificuldade_predominante ? <SeloDificuldade dificuldade={materia.dificuldade_predominante} /> : null}
      <BotaoIcone icone="trash-outline" rotulo={`Excluir ${materia.nome}`} cor={cores.perigo} tamanho={18} onPress={() => aoExcluir(materia)} />
      <Ionicons name="chevron-forward" size={18} color={cores.primaria} />
    </Pressable>
  );
}

/** Painel "Registrar conteúdo" (desktop). */
function RegistrarConteudo({ materias, aoSalvar, semMoldura = false }) {
  const toast = useToast();
  const [form, setForm] = useState({ titulo: '', materia_id: null, dificuldade: null, data_estudo: hojeISO() });
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);
  const mudar = (campo) => (valor) => {
    setForm((f) => ({ ...f, [campo]: valor }));
    setErros((e) => ({ ...e, [campo]: null }));
  };

  async function salvar() {
    const e = {};
    if (!form.titulo.trim()) e.titulo = 'Descreva o que você estudou.';
    if (!form.materia_id) e.materia_id = 'Escolha a matéria.';
    if (!form.dificuldade) e.dificuldade = 'Escolha a dificuldade.';
    const erroData = form.data_estudo === 'invalida' ? 'Essa data não existe.' : validarDataEstudo(form.data_estudo);
    if (erroData) e.data_estudo = erroData;
    setErros(e);
    if (Object.keys(e).length) return;
    setSalvando(true);
    try {
      const c = await criarConteudo({ ...form, titulo: form.titulo.trim() });
      const n = c?.revisoes?.length || 3;
      toast.sucesso(`Conteúdo registrado! ${n} ${n === 1 ? 'revisão foi agendada' : 'revisões foram agendadas'}.`);
      setForm({ titulo: '', materia_id: form.materia_id, dificuldade: null, data_estudo: hojeISO() });
      aoSalvar();
    } catch (err) {
      toast.erro(mensagemDeErro(err, 'Não foi possível salvar o conteúdo.'));
    } finally {
      setSalvando(false);
    }
  }

  const Moldura = semMoldura ? View : Cartao;
  return (
    <Moldura style={semMoldura ? null : { padding: espaco.xl }}>
      {!semMoldura ? <Text style={styles.painelTitulo}>Registrar conteúdo</Text> : null}
      {!semMoldura ? <Text style={styles.painelTexto}>Adicione um novo tópico ou conteúdo para organizar seus estudos.</Text> : null}
      <Campo rotulo="Nome do tópico" placeholder="Ex: Normalização 3FN" value={form.titulo} onChangeText={mudar('titulo')} erro={erros.titulo} maxLength={120} />
      <Seletor
        rotulo="Matéria"
        placeholder="Selecione uma matéria"
        valor={form.materia_id}
        aoMudar={mudar('materia_id')}
        opcoes={materias.map((m) => ({ valor: m.id, rotulo: m.nome, cor: m.cor_hex }))}
        erro={erros.materia_id}
      />
      <Seletor
        rotulo="Dificuldade"
        placeholder="Selecione a dificuldade"
        valor={form.dificuldade}
        aoMudar={mudar('dificuldade')}
        opcoes={LISTA_DIFICULDADES.map((d) => ({ valor: d, rotulo: DIFICULDADES[d].rotulo, cor: DIFICULDADES[d].cor }))}
        erro={erros.dificuldade}
      />
      <Text style={styles.rotulo}>Data do estudo</Text>
      <SeletorData valor={form.data_estudo === 'invalida' ? null : form.data_estudo} aoMudar={mudar('data_estudo')} erro={erros.data_estudo} />
      <Botao titulo="Salvar conteúdo" onPress={salvar} carregando={salvando} desabilitado={materias.length === 0} />
      {materias.length === 0 ? <Text style={[fonte.legenda, { textAlign: 'center', marginTop: espaco.sm }]}>Crie uma matéria primeiro.</Text> : null}
    </Moldura>
  );
}

export default function Materias() {
  const toast = useToast();
  const desktop = useDesktop();
  const { dados, setDados, carregando, atualizando, erro, recarregar, atualizar } = useDados(listarMaterias, []);
  // ?registrar=1 abre direto o formulário "Registrar estudo" (atalho da tela inicial)
  const { registrar } = useLocalSearchParams();
  const [registrando, setRegistrando] = useState(false);
  useEffect(() => {
    if (registrar && !desktop) setRegistrando(true);
  }, [registrar, desktop]);

  async function excluir(materia) {
    const extra =
      materia.total_conteudos > 0
        ? ` Os ${materia.total_conteudos} tópico(s), todas as revisões e o tempo de foco registrado nela também serão apagados.`
        : '';
    const ok = await confirmar({
      titulo: `Excluir "${materia.nome}"?`,
      mensagem: `Essa ação não pode ser desfeita.${extra}`,
      textoConfirmar: 'Excluir',
      destrutivo: true,
    });
    if (!ok) return;
    try {
      await excluirMateria(materia.id);
      setDados((lista) => lista.filter((m) => m.id !== materia.id));
      toast.sucesso('Matéria excluída.');
    } catch (e) {
      toast.erro(mensagemDeErro(e, 'Não foi possível excluir.'));
    }
  }

  if (carregando) return <Tela><Carregando mensagem="Carregando matérias..." /></Tela>;
  if (erro) return <Tela><EstadoErro mensagem={erro} aoTentarNovamente={recarregar} /></Tela>;

  const novaMateria = () => router.push('/materia/nova');
  const materias = dados || [];

  if (desktop) {
    return (
      <MateriasWeb
        materias={materias}
        aoExcluir={excluir}
        formulario={<RegistrarConteudo materias={materias} aoSalvar={() => recarregar({ silencioso: true })} semMoldura />}
      />
    );
  }

  const cabecalho = (
    <View style={styles.cabecalho}>
      {!desktop ? <Ionicons name="library" size={26} color={cores.primaria} /> : null}
      <View style={{ flex: 1 }}>
        <Text style={[fonte.titulo, !desktop && { fontSize: 24 }]}>Matérias e tópicos</Text>
        {desktop ? <Text style={styles.sub}>Organize suas disciplinas e acompanhe as próximas revisões.</Text> : null}
      </View>
      {desktop ? (
        <Botao titulo="Nova matéria" icone="add" compacto onPress={novaMateria} />
      ) : (
        <Pressable onPress={novaMateria} accessibilityRole="button" accessibilityLabel="Nova matéria" style={styles.botaoRedondo}>
          <Ionicons name="add" size={26} color={cores.branco} />
        </Pressable>
      )}
    </View>
  );

  const lista = (
    <Cartao style={desktop ? { padding: espaco.xl } : styles.listaCelular}>
      <View style={styles.listaTopo}>
        <Text style={styles.listaTitulo}>Suas matérias ({materias.length})</Text>
        {!desktop ? <Botao titulo="Nova matéria" icone="add" variante="contorno" compacto onPress={novaMateria} /> : null}
      </View>
      {materias.length === 0 ? (
        <EstadoVazio
          compacto
          icone="library-outline"
          titulo="Nenhuma matéria ainda"
          mensagem="Comece cadastrando as disciplinas que você estuda, como Banco de Dados ou Matemática."
          acao={<Botao titulo="Cadastrar primeira matéria" icone="add" onPress={novaMateria} />}
        />
      ) : (
        <View style={{ gap: espaco.md }}>
          {materias.map((m) => (
            <ItemMateria key={m.id} materia={m} desktop={desktop} aoExcluir={excluir} />
          ))}
        </View>
      )}
    </Cartao>
  );

  return (
    <Tela rolar refreshControl={<RefreshControl refreshing={atualizando} onRefresh={atualizar} tintColor={cores.primaria} />}>
      {cabecalho}
      {!desktop ? <Text style={[styles.sub, { marginTop: -espaco.sm, marginBottom: espaco.lg }]}>Organize suas disciplinas e acompanhe as próximas revisões.</Text> : null}
      {desktop ? (
        <View style={styles.linhaDesktop}>
          <View style={{ flex: 1.55 }}>{lista}</View>
          <View style={{ flex: 1 }}>
            <RegistrarConteudo materias={materias} aoSalvar={() => recarregar({ silencioso: true })} />
          </View>
        </View>
      ) : (
        <>
          <Botao
            titulo="Registrar estudo"
            icone="create-outline"
            onPress={() => setRegistrando(true)}
            desabilitado={materias.length === 0}
            style={{ marginBottom: espaco.lg }}
          />
          {lista}
        </>
      )}
      <Folha visivel={registrando} aoFechar={() => setRegistrando(false)} titulo="Registrar estudo">
        <Text style={[styles.sub, { marginTop: 0, marginBottom: espaco.lg }]}>Escolha a matéria, o tópico e quando você estudou. As revisões são agendadas na hora.</Text>
        <RegistrarConteudo
          materias={materias}
          semMoldura
          aoSalvar={() => {
            setRegistrando(false);
            recarregar({ silencioso: true });
          }}
        />
      </Folha>
    </Tela>
  );
}

const styles = StyleSheet.create({
  itemProgresso: { flexDirection: 'row', alignItems: 'center', gap: espaco.sm, marginTop: 6 },
  itemProgressoTexto: { fontSize: 12, color: cores.textoSuave },
  itemProxima: { fontSize: 12, color: cores.textoSecundario, marginTop: 3 },
  cabecalho: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, marginBottom: espaco.lg },
  sub: { fontSize: 15, color: cores.textoSecundario, marginTop: 4 },
  botaoRedondo: { width: 46, height: 46, borderRadius: 23, backgroundColor: cores.primaria, alignItems: 'center', justifyContent: 'center' },
  linhaDesktop: { flexDirection: 'row', gap: espaco.xl, alignItems: 'flex-start' },
  listaCelular: { padding: 0, backgroundColor: 'transparent', borderWidth: 0, shadowOpacity: 0, elevation: 0 },
  listaTopo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: espaco.lg },
  listaTitulo: { fontSize: 18, fontWeight: '800', color: cores.texto },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm,
    backgroundColor: cores.superficie,
    borderRadius: raio.md,
    paddingVertical: 14,
    paddingHorizontal: espaco.lg,
    borderWidth: 1,
    borderColor: cores.bordaSuave,
    shadowColor: '#3B2BB3',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  itemBarra: { width: 6, height: 40, borderRadius: 3, marginRight: espaco.sm },
  itemNome: { fontSize: 16, fontWeight: '800', color: cores.texto },
  itemResumo: { fontSize: 13, color: cores.textoSuave, marginTop: 2 },
  painelTitulo: { fontSize: 20, fontWeight: '800', color: cores.texto },
  painelTexto: { fontSize: 14, color: cores.textoSecundario, marginTop: 4, marginBottom: espaco.xl, lineHeight: 20 },
  rotulo: { fontSize: 14, fontWeight: '600', color: cores.texto, marginBottom: 6 },
});
