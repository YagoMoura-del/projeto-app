/**
 * Perfil / Configurações: dados do aluno, nível e conquistas, preferências,
 * direitos LGPD (RNF03 — exportar e excluir) e logout (RF01).
 */
import { useState } from 'react';
import { Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import PerfilWeb from '@/components/web/PerfilWeb';
import Logo from '@/components/Logo';
import {
  Avatar,
  BarraProgresso,
  Botao,
  BotaoIcone,
  Cabecalho,
  Campo,
  Cartao,
  Folha,
  LinhaInterruptor,
  LinhaMenu,
  Selo,
  Tela,
  useDesktop,
} from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { usePomodoro } from '@/contexts/PomodoroContext';
import { usePreferencias } from '@/contexts/PreferenciasContext';
import { useToast } from '@/contexts/ToastContext';
import { useDados } from '@/hooks/useDados';
import { confirmar } from '@/lib/confirmar';
import { hojeISO } from '@/lib/datas';
import { mensagemDeErro } from '@/lib/erros';
import { useTema } from '@/lib/tema';
import { mascote, useMascote } from '@/lib/mascote';
import { XP_POR_NIVEL } from '@/lib/metricas';
import { excluirMinhaConta, exportarMeusDados } from '@/services/conta';
import { carregarDashboard } from '@/services/dashboard';
import { cores, espaco, fonte, raio } from '@/theme';

/** Na web baixa um arquivo .json; no celular abre o menu de compartilhar. */
async function entregarArquivo(nome, conteudo) {
  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([conteudo], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = nome;
    a.click();
    URL.revokeObjectURL(url);
    return;
  }
  await Share.share({ title: nome, message: conteudo });
}

function Medalha({ conquista, tamanho = 52 }) {
  return (
    <View style={{ alignItems: 'center', width: tamanho + 24 }} accessibilityLabel={`${conquista.titulo}: ${conquista.ok ? 'desbloqueada' : 'bloqueada'}`}>
      <View
        style={[
          styles.medalha,
          { width: tamanho, height: tamanho, borderRadius: tamanho / 2, backgroundColor: conquista.ok ? `${conquista.cor}22` : cores.bloqueado },
        ]}
      >
        <Ionicons name={conquista.ok ? conquista.icone : 'lock-closed'} size={tamanho * 0.5} color={conquista.ok ? conquista.cor : cores.bloqueadoIcone} />
      </View>
    </View>
  );
}

export default function Perfil() {
  const { usuario, nome, sair, atualizarNome } = useAuth();
  const { status, somAtivo, setSomAtivo, testarSom } = usePomodoro();
  const { avisos, definir } = usePreferencias();
  const toast = useToast();
  const desktop = useDesktop();
  const { dados: m } = useDados(() => carregarDashboard(), []);

  const [folha, setFolha] = useState(null); // 'conquistas' | 'config' | 'tema' | 'sobre' | 'editar'
  const [novoNome, setNovoNome] = useState(nome);
  const [ocupado, setOcupado] = useState(null);

  async function aoSair() {
    const ok = await confirmar({
      titulo: 'Sair da conta?',
      mensagem:
        status === 'rodando'
          ? 'Seu foco em andamento será interrompido e não será registrado.'
          : 'Seus dados continuam salvos na nuvem. Você poderá entrar novamente com e-mail e senha.',
      textoConfirmar: 'Sair',
      destrutivo: true,
    });
    if (!ok) return;
    setOcupado('sair');
    await sair();
  }

  async function aoExportar() {
    setOcupado('exportar');
    try {
      const dados = await exportarMeusDados(usuario);
      await entregarArquivo(`revisaotech-meus-dados-${hojeISO()}.json`, JSON.stringify(dados, null, 2));
      toast.sucesso('Seus dados foram exportados.');
    } catch (e) {
      toast.erro(mensagemDeErro(e, 'Não foi possível exportar seus dados.'));
    } finally {
      setOcupado(null);
    }
  }

  async function aoExcluirConta() {
    const ok = await confirmar({
      titulo: 'Excluir sua conta definitivamente?',
      mensagem: 'Todas as suas matérias, tópicos, revisões e sessões de estudo serão apagados para sempre. Essa ação não pode ser desfeita.',
      textoConfirmar: 'Excluir tudo',
      destrutivo: true,
    });
    if (!ok) return;
    setOcupado('excluir');
    try {
      await excluirMinhaConta();
      await sair();
    } catch (e) {
      toast.erro(mensagemDeErro(e, 'Não foi possível excluir a conta.'));
      setOcupado(null);
    }
  }

  async function salvarNome() {
    if (novoNome.trim().length < 2) return toast.erro('Digite um nome com pelo menos 2 letras.');
    setOcupado('nome');
    try {
      await atualizarNome(novoNome);
      toast.sucesso('Perfil atualizado.');
      setFolha(null);
    } catch (e) {
      toast.erro(mensagemDeErro(e, 'Não foi possível atualizar o perfil.'));
    } finally {
      setOcupado(null);
    }
  }

  const conquistas = m?.conquistas ?? [];
  const desbloqueadas = conquistas.filter((c) => c.ok).length;
  const tema = useTema();
  const revi = useMascote();

  const configuracoes = (
    <View>
      <LinhaInterruptor icone="notifications-outline" titulo="Notificações" descricao="Aviso de revisões atrasadas no painel" valor={avisos} aoMudar={(v) => definir('avisos', v)} />
      <LinhaInterruptor
        icone="moon-outline"
        titulo="Modo escuro"
        descricao={tema.disponivel ? 'Deixa o site com fundo escuro' : 'Disponível na versão web'}
        valor={tema.escuro}
        desabilitado={!tema.disponivel}
        aoMudar={(v) => tema.definir(v ? 'escuro' : 'claro')}
      />
      <LinhaInterruptor
        icone="happy-outline"
        titulo="Mostrar a Revi"
        descricao="A corujinha com reações e dicas"
        valor={!revi.oculta}
        aoMudar={(v) => mascote.definirOculta(!v)}
      />
      <LinhaInterruptor icone="volume-high-outline" titulo="Som de notificações" descricao="Alerta ao fim de cada ciclo do Pomodoro" valor={somAtivo} aoMudar={setSomAtivo} />
    </View>
  );

  const privacidade = (
    <View style={{ gap: espaco.sm }}>
      <LinhaMenu icone="document-text-outline" titulo="Política de privacidade" onPress={() => router.push('/privacidade')} />
      <LinhaMenu icone="download-outline" titulo={ocupado === 'exportar' ? 'Exportando...' : 'Exportar meus dados (.json)'} onPress={aoExportar} />
      <LinhaMenu icone="trash-outline" titulo={ocupado === 'excluir' ? 'Excluindo...' : 'Excluir minha conta'} perigo onPress={aoExcluirConta} />
    </View>
  );

  const editarPerfil = () => {
    setNovoNome(nome);
    setFolha('editar');
  };

  const folhas = (
    <>
      <Folha visivel={folha === 'editar'} aoFechar={() => setFolha(null)} titulo="Editar perfil">
        <Campo rotulo="Nome" icone="person-outline" value={novoNome} onChangeText={setNovoNome} maxLength={60} onSubmitEditing={salvarNome} />
        <Text style={[fonte.legenda, { marginBottom: espaco.lg }]}>E-mail: {usuario?.email}</Text>
        <Botao titulo="Salvar" icone="checkmark" onPress={salvarNome} carregando={ocupado === 'nome'} />
      </Folha>
      <Folha visivel={folha === 'conquistas'} aoFechar={() => setFolha(null)} titulo={`Conquistas (${desbloqueadas}/${conquistas.length})`}>
        {conquistas.map((c) => (
          <View key={c.id} style={styles.conquistaLinha}>
            <Medalha conquista={c} tamanho={44} />
            <View style={{ flex: 1 }}>
              <Text style={styles.conquistaTitulo}>{c.titulo}</Text>
              <Text style={fonte.legenda}>{c.descricao}</Text>
            </View>
            {c.ok ? <Ionicons name="checkmark-circle" size={22} color={cores.sucesso} /> : null}
          </View>
        ))}
      </Folha>
      <Folha visivel={folha === 'config'} aoFechar={() => setFolha(null)} titulo="Configurações">
        {configuracoes}
        <Text style={[styles.secao, { marginTop: espaco.lg }]}>Privacidade e dados (LGPD)</Text>
        {privacidade}
      </Folha>
      <Folha visivel={folha === 'tema'} aoFechar={() => setFolha(null)} titulo="Tema do app">
        {tema.disponivel ? (
          [
            ['sistema', 'phone-portrait-outline', 'Igual ao aparelho'],
            ['claro', 'sunny-outline', 'Claro'],
            ['escuro', 'moon-outline', 'Escuro'],
          ].map(([valor, icone, titulo]) => (
            <LinhaMenu
              key={valor}
              icone={icone}
              titulo={titulo}
              valor={tema.preferencia === valor ? 'Ativo' : undefined}
              onPress={() => {
                tema.definir(valor);
                setFolha(null);
              }}
            />
          ))
        ) : (
          <>
            <LinhaMenu icone="sunny" titulo="Claro" valor="Ativo" onPress={() => setFolha(null)} />
            <LinhaInterruptor icone="moon-outline" titulo="Escuro" descricao="Disponível na versão web" valor={false} desabilitado aoMudar={() => {}} />
          </>
        )}
      </Folha>
      <Folha visivel={folha === 'sobre'} aoFechar={() => setFolha(null)} titulo="Sobre o RevisãoTech">
        <View style={{ alignItems: 'center', marginBottom: espaco.lg }}>
          <Logo variante="vertical" tamanho={70} tamanhoTexto={26} />
          <Text style={[fonte.legenda, { marginTop: 4 }]}>Versão 1.0 · MVP</Text>
        </View>
        <Text style={styles.sobre}>
          Aplicativo de estudos com revisão espaçada (+1, +7 e +30 dias), cronômetro Pomodoro com tempo líquido e painel de
          desempenho. Projeto final do Curso Técnico em Desenvolvimento de Sistemas.
        </Text>
        <Text style={[fonte.legenda, { marginTop: espaco.md }]}>Feito com React Native (Expo), Supabase e Vercel.</Text>
      </Folha>
    </>
  );

  const nivel = (
    <Cartao style={styles.nivel}>
      <View style={styles.nivelTopo}>
        <Ionicons name="star" size={20} color="#F5A623" />
        <Text style={styles.nivelTexto}>Nível {m?.nivel ?? 1}</Text>
        <Text style={styles.nivelXp}>{(m?.xp ?? 0).toLocaleString('pt-BR')} XP</Text>
      </View>
      <BarraProgresso valor={m?.progressoNivel ?? 0} altura={9} />
      <Text style={[fonte.legenda, { marginTop: 6 }]}>
        {XP_POR_NIVEL - Math.round((m?.progressoNivel ?? 0) * XP_POR_NIVEL)} XP para o próximo nível · revisões valem 20 XP e cada minuto de foco, 2 XP
      </Text>
    </Cartao>
  );

  if (desktop) {
    return (
      <PerfilWeb
        nome={nome}
        email={usuario?.email}
        m={m}
        novoNome={novoNome}
        setNovoNome={setNovoNome}
        salvarNome={salvarNome}
        ocupado={ocupado}
        avisos={avisos}
        aoMudarAvisos={(v) => definir('avisos', v)}
        som={somAtivo}
        aoMudarSom={setSomAtivo}
        testarSom={testarSom}
        aoSair={aoSair}
        aoExportar={aoExportar}
        aoExcluirConta={aoExcluirConta}
      />
    );
  }

  return (
    <Tela rolar>
      <Cabecalho
        titulo="Perfil"
        centralizado
        voltar={() => (router.canGoBack() ? router.back() : router.navigate('/'))}
        direita={<BotaoIcone icone="settings" rotulo="Configurações" cor={cores.primaria} tamanho={24} onPress={() => setFolha('config')} />}
      />
      <View style={styles.perfilCelular}>
        <Avatar nome={nome} tamanho={96} onPress={editarPerfil} />
        <Text style={[styles.nome, { textAlign: 'center', marginTop: espaco.md }]}>{nome}</Text>
        <Text style={[styles.papel, { textAlign: 'center' }]}>Estudante</Text>
        <Pressable onPress={editarPerfil} accessibilityRole="button" style={{ marginTop: 6 }}>
          <Selo texto="Editar perfil" icone="pencil" cor={cores.primaria} fundo={cores.primariaClara} />
        </Pressable>
      </View>
      {nivel}
      <Cartao style={styles.menu}>
        <LinhaMenu icone="trophy" corIcone="#F5A623" titulo="Minhas conquistas" valor={`${desbloqueadas}/${conquistas.length}`} onPress={() => setFolha('conquistas')} />
        <LinhaMenu icone="settings" titulo="Configurações" onPress={() => setFolha('config')} />
        <LinhaMenu
          icone="contrast"
          titulo="Tema do app"
          valor={{ sistema: 'Igual ao aparelho', claro: 'Claro', escuro: 'Escuro' }[tema.disponivel ? tema.preferencia : 'claro']}
          onPress={() => setFolha('tema')}
        />
        <LinhaMenu
          icone="school"
          titulo="Rever o tutorial"
          onPress={() => {
            setFolha(null);
            mascote.abrirTutorial();
          }}
        />
        <LinhaMenu icone="information-circle" titulo="Sobre o RevisãoTech" onPress={() => setFolha('sobre')} />
      </Cartao>
      <Botao titulo="Sair da conta" icone="log-out-outline" variante="perigo" onPress={aoSair} carregando={ocupado === 'sair'} style={{ marginTop: espaco.xl }} />
      {folhas}
    </Tela>
  );
}

const styles = StyleSheet.create({
  linhaDesktop: { flexDirection: 'row', gap: espaco.xl, alignItems: 'flex-start' },
  cartaoPerfil: { flexDirection: 'row', alignItems: 'center', gap: espaco.xl, padding: espaco.xl },
  nome: { fontSize: 22, fontWeight: '800', color: cores.texto, letterSpacing: -0.4 },
  papel: { fontSize: 15, color: cores.textoSecundario, marginBottom: 2 },
  perfilCelular: { alignItems: 'center', marginBottom: espaco.xl },
  nivel: { padding: espaco.lg, gap: espaco.sm },
  nivelTopo: { flexDirection: 'row', alignItems: 'center', gap: espaco.sm },
  nivelTexto: { flex: 1, fontSize: 16, fontWeight: '800', color: cores.texto },
  nivelXp: { fontSize: 15, fontWeight: '800', color: cores.texto },
  menu: { marginTop: espaco.lg, paddingVertical: espaco.xs, paddingHorizontal: espaco.xs, borderRadius: raio.lg },
  secaoTopo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: espaco.md },
  secao: { fontSize: 18, fontWeight: '800', color: cores.texto },
  verTodas: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  verTodasTexto: { color: cores.primaria, fontWeight: '700' },
  medalhas: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: espaco.sm },
  medalha: { alignItems: 'center', justifyContent: 'center' },
  conquistaLinha: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, paddingVertical: espaco.sm },
  conquistaTitulo: { fontSize: 15, fontWeight: '800', color: cores.texto },
  sobre: { fontSize: 15, lineHeight: 22, color: cores.textoSecundario },
});
