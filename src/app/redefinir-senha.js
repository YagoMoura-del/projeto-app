/**
 * Página aberta pelo link "redefinir senha" do e-mail.
 * O Supabase cria uma sessão de recuperação ao abrir o link; aqui o
 * aluno define a nova senha e segue para o app.
 */
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { router } from 'expo-router';
import { Aviso, AvisoErro, Botao, Campo } from '@/components/ui';
import LayoutEntrada from '@/components/LayoutEntrada';
import { useAuth } from '@/contexts/AuthContext';
import { explicarErro } from '@/lib/erros';
import { cores, espaco } from '@/theme';
import { DISPLAY } from '@/components/web/base';

export default function RedefinirSenha() {
  const { session, redefinirSenha } = useAuth();
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState(null);
  const [salvando, setSalvando] = useState(false);

  async function salvar() {
    const e = {};
    if (senha.length < 6) e.senha = 'Use pelo menos 6 caracteres.';
    if (confirmacao !== senha) e.confirmacao = 'As senhas não conferem.';
    setErros(e);
    if (Object.keys(e).length) return;
    setSalvando(true);
    try {
      await redefinirSenha(senha);
      router.replace('/');
    } catch (err) {
      setErroGeral(await explicarErro(err));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <LayoutEntrada>
      <Text style={styles.titulo}>Criar nova senha</Text>
      {!session ? (
        <>
          <Aviso>Este link expirou ou já foi usado. Peça um novo em "Esqueceu sua senha?".</Aviso>
          <Botao titulo="Ir para o login" onPress={() => router.replace('/login')} />
        </>
      ) : (
        <>
          <Text style={styles.subtitulo}>Escolha uma senha nova para a conta {session.user.email}.</Text>
          <AvisoErro erro={erroGeral} />
          <Campo icone="lock-closed-outline" placeholder="Nova senha" value={senha} onChangeText={setSenha} senha autoComplete="new-password" erro={erros.senha} />
          <Campo icone="shield-checkmark-outline" placeholder="Confirmar nova senha" value={confirmacao} onChangeText={setConfirmacao} senha autoComplete="new-password" erro={erros.confirmacao} onSubmitEditing={salvar} />
          <Botao titulo="Salvar nova senha" iconeDireita="arrow-forward" onPress={salvar} carregando={salvando} />
        </>
      )}
    </LayoutEntrada>
  );
}

const styles = StyleSheet.create({
  titulo: { fontFamily: DISPLAY, fontSize: 28, fontWeight: '800', color: cores.texto, letterSpacing: -0.8, marginBottom: espaco.sm },
  subtitulo: { fontSize: 15, color: cores.textoSecundario, marginBottom: espaco.xl, lineHeight: 22 },
});
