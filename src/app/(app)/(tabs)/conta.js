/**
 * Conta: perfil, encerramento de sessão (RF01) e direitos do titular dos
 * dados pela LGPD (RNF03): acesso/portabilidade e eliminação.
 */
import { useState } from 'react';
import { Platform, Share, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Botao, Cabecalho, Cartao, Tela } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { usePomodoro } from '@/contexts/PomodoroContext';
import { useToast } from '@/contexts/ToastContext';
import { confirmar } from '@/lib/confirmar';
import { hojeISO } from '@/lib/datas';
import { mensagemDeErro } from '@/lib/erros';
import { excluirMinhaConta, exportarMeusDados } from '@/services/conta';
import { cores, espaco, fonte, raio } from '@/theme';

function Linha({ icone, titulo, texto }) {
  return (
    <View style={styles.linha}>
      <Ionicons name={icone} size={20} color={cores.primaria} />
      <View style={{ flex: 1 }}>
        <Text style={styles.linhaTitulo}>{titulo}</Text>
        <Text style={[fonte.legenda, { lineHeight: 18 }]}>{texto}</Text>
      </View>
    </View>
  );
}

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

export default function Conta() {
  const { usuario, nome, sair } = useAuth();
  const { status } = usePomodoro();
  const toast = useToast();
  const [ocupado, setOcupado] = useState(null); // 'sair' | 'exportar' | 'excluir'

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
    await sair(); // o layout protegido redireciona para o login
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
      mensagem:
        'Todas as suas matérias, conteúdos, revisões e sessões de estudo serão apagados para sempre. Essa ação não pode ser desfeita.',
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

  const desde = usuario?.created_at
    ? new Date(usuario.created_at).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
    : '';

  return (
    <Tela rolar>
      <Cabecalho titulo="Conta" />
      <Cartao style={styles.perfil}>
        <View style={styles.avatar}>
          <Text style={styles.avatarTexto}>{nome.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.nome} numberOfLines={1}>{nome}</Text>
          <Text style={fonte.legenda} numberOfLines={1}>{usuario?.email}</Text>
          {desde ? <Text style={[fonte.legenda, { marginTop: 2 }]}>Estudando desde {desde}</Text> : null}
        </View>
      </Cartao>

      <Text style={styles.secao}>Como o RevisãoTech funciona</Text>
      <Cartao style={{ gap: espaco.lg }}>
        <Linha icone="calendar-outline" titulo="Revisões em +1, +7 e +30 dias" texto="Ao registrar um estudo, o app agenda 3 revisões contadas a partir da data em que você estudou." />
        <Linha icone="list-outline" titulo="Painel diário" texto="A tela inicial separa o que está atrasado, o que é para hoje e o que vem nos próximos dias." />
        <Linha icone="timer-outline" titulo="Tempo líquido de verdade" texto="Só os focos concluídos no Pomodoro contam. Pausas curtas e longas ficam de fora." />
        <Linha icone="flag-outline" titulo="Pontos fracos à vista" texto="Classifique a dificuldade dos conteúdos: os difíceis aparecem primeiro e destacam as matérias críticas." />
      </Cartao>

      <Text style={styles.secao}>Privacidade e seus dados (LGPD)</Text>
      <Cartao style={{ gap: espaco.md }}>
        <Text style={[fonte.legenda, { lineHeight: 19 }]}>
          Seus dados ficam protegidos por regras de acesso no banco (cada usuário só vê os próprios registros) e sua senha é
          armazenada criptografada. Você pode baixar ou apagar tudo quando quiser.
        </Text>
        <Botao titulo="Política de privacidade" icone="document-text-outline" variante="contorno" onPress={() => router.push('/privacidade')} />
        <Botao titulo="Exportar meus dados (.json)" icone="download-outline" variante="secundario" onPress={aoExportar} carregando={ocupado === 'exportar'} desabilitado={!!ocupado} />
        <Botao titulo="Excluir minha conta" icone="trash-outline" variante="perigo" onPress={aoExcluirConta} carregando={ocupado === 'excluir'} desabilitado={!!ocupado} />
      </Cartao>

      <Botao titulo="Sair da conta" icone="log-out-outline" variante="contorno" onPress={aoSair} carregando={ocupado === 'sair'} desabilitado={!!ocupado} style={{ marginTop: espaco.xxl }} />
      <Text style={styles.versao}>RevisãoTech v1.0 · MVP</Text>
    </Tela>
  );
}

const styles = StyleSheet.create({
  perfil: { flexDirection: 'row', alignItems: 'center', gap: espaco.lg },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: cores.primaria, alignItems: 'center', justifyContent: 'center' },
  avatarTexto: { color: cores.branco, fontSize: 24, fontWeight: '800' },
  nome: { fontSize: 18, fontWeight: '800', color: cores.texto },
  secao: { ...fonte.subtitulo, fontSize: 16, marginTop: espaco.xxl, marginBottom: espaco.md },
  linha: { flexDirection: 'row', gap: espaco.md, alignItems: 'flex-start' },
  linhaTitulo: { fontSize: 15, fontWeight: '700', color: cores.texto, marginBottom: 2 },
  versao: { ...fonte.legenda, textAlign: 'center', marginTop: espaco.lg, borderRadius: raio.sm },
});
