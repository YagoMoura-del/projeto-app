/** RF01 — Cadastro de nova conta, com consentimento LGPD (RNF03). */
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Link, router } from 'expo-router';
import { mascote } from '@/lib/mascote';
import { Aviso, AvisoErro, Botao, Campo } from '@/components/ui';
import { CaixaSelecao } from '@/components/campos';
import LayoutEntrada from '@/components/LayoutEntrada';
import { useAuth } from '@/contexts/AuthContext';
import { explicarErro } from '@/lib/erros';
import { cores, espaco } from '@/theme';
import { DISPLAY } from '@/components/web/base';

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Cadastro() {
  const { cadastrar } = useAuth();
  const [form, setForm] = useState({ nome: '', email: '', senha: '', confirmacao: '', aceite: false });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState(null);
  const [confirmacaoEnviada, setConfirmacaoEnviada] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const alterar = (campo) => (valor) => setForm((f) => ({ ...f, [campo]: valor }));

  function validar() {
    const e = {};
    if (form.nome.trim().length < 2) e.nome = 'Como podemos te chamar?';
    if (!EMAIL_VALIDO.test(form.email.trim())) e.email = 'Digite um e-mail válido.';
    if (form.senha.length < 6) e.senha = 'Use pelo menos 6 caracteres.';
    if (form.confirmacao !== form.senha) e.confirmacao = 'As senhas não conferem.';
    if (!form.aceite) e.aceite = 'Para criar a conta, aceite a política de privacidade.';
    setErros(e);
    return Object.keys(e).length === 0;
  }

  async function aoCadastrar() {
    setErroGeral(null);
    if (!validar()) return;
    setEnviando(true);
    try {
      const { precisaConfirmar } = await cadastrar(form.nome, form.email, form.senha);
      if (precisaConfirmar) setConfirmacaoEnviada(true);
      mascote.reagir('animada', precisaConfirmar ? 'Conta criada! Confirme pelo link que chegou no seu e-mail.' : 'Conta criada! Que bom ter você aqui.', { importante: true });
    } catch (e) {
      const problema = await explicarErro(e);
      setErroGeral(problema);
      mascote.reagir(/^NET|^SRV/.test(problema?.codigo || '') ? 'triste' : 'pensativa', 'Ops, a conta não foi criada. Veja o aviso para saber o motivo.', { importante: true });
    } finally {
      setEnviando(false);
    }
  }

  if (confirmacaoEnviada) {
    return (
      <LayoutEntrada>
        <Text style={styles.titulo}>Confirme seu e-mail</Text>
        <Aviso tipo="sucesso">Conta criada! Enviamos um link de confirmação para {form.email.trim()}.</Aviso>
        <Text style={styles.subtitulo}>Abra o e-mail, clique no link e depois volte para entrar. Confira também o spam.</Text>
        <Botao titulo="Ir para o login" iconeDireita="arrow-forward" onPress={() => router.replace('/login')} />
      </LayoutEntrada>
    );
  }

  return (
    <LayoutEntrada slogan="Estude melhor. Conquiste mais.">
      <Text style={styles.titulo}>Criar conta</Text>
      <Text style={styles.subtitulo}>Monte seu cronograma de revisões em minutos.</Text>
      <AvisoErro erro={erroGeral} />
      <Campo icone="person-outline" placeholder="Nome" value={form.nome} onChangeText={alterar('nome')} erro={erros.nome} autoComplete="name" />
      <Campo
        icone="mail-outline"
        placeholder="E-mail"
        value={form.email}
        onChangeText={alterar('email')}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        erro={erros.email}
      />
      <Campo icone="lock-closed-outline" placeholder="Senha (mínimo 6 caracteres)" value={form.senha} onChangeText={alterar('senha')} senha autoComplete="new-password" erro={erros.senha} />
      <Campo
        icone="shield-checkmark-outline"
        placeholder="Confirmar senha"
        value={form.confirmacao}
        onChangeText={alterar('confirmacao')}
        senha
        autoComplete="new-password"
        erro={erros.confirmacao}
        onSubmitEditing={aoCadastrar}
      />
      {/* LGPD: consentimento explícito para o tratamento dos dados */}
      <CaixaSelecao marcado={form.aceite} aoMudar={alterar('aceite')} erro={erros.aceite} rotulo="Aceito a Política de Privacidade">
        <Text style={styles.aceite}>
          Li e aceito a{' '}
          <Link href="/privacidade" style={styles.link}>
            Política de Privacidade
          </Link>{' '}
          e autorizo o uso dos meus dados para o funcionamento do RevisãoTech.
        </Text>
      </CaixaSelecao>
      <Botao titulo="Criar conta" iconeDireita="arrow-forward" onPress={aoCadastrar} carregando={enviando} />
      <View style={styles.rodape}>
        <Text style={styles.rodapeTexto}>Já tem conta? </Text>
        <Link href="/login" style={styles.link}>
          Entrar
        </Link>
      </View>
    </LayoutEntrada>
  );
}

const styles = StyleSheet.create({
  titulo: { fontFamily: DISPLAY, fontSize: 28, fontWeight: '800', color: cores.texto, letterSpacing: -0.8 },
  subtitulo: { fontSize: 15, color: cores.textoSecundario, marginTop: 6, marginBottom: espaco.xl, lineHeight: 22 },
  aceite: { color: cores.textoSecundario, fontSize: 14, lineHeight: 20 },
  rodape: { flexDirection: 'row', justifyContent: 'center', marginTop: espaco.xl, flexWrap: 'wrap' },
  rodapeTexto: { color: cores.textoSecundario, fontSize: 15 },
  link: { color: cores.primaria, fontWeight: '800', fontSize: 15, textDecorationLine: 'underline' },
});
