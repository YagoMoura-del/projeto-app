/** RF01 — Login com e-mail e senha (layout desktop e celular). */
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Link, router } from 'expo-router';
import { Aviso, Botao, Campo, useDesktop } from '@/components/ui';
import LayoutEntrada from '@/components/LayoutEntrada';
import { useAuth } from '@/contexts/AuthContext';
import { mensagemDeErro } from '@/lib/erros';
import { cores, espaco } from '@/theme';

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { entrar } = useAuth();
  const desktop = useDesktop();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function aoEntrar() {
    const novosErros = {};
    if (!EMAIL_VALIDO.test(email.trim())) novosErros.email = 'Digite um e-mail válido.';
    if (!senha) novosErros.senha = 'Digite sua senha.';
    setErros(novosErros);
    setErroGeral('');
    if (Object.keys(novosErros).length) return;

    setEnviando(true);
    try {
      await entrar(email, senha);
      // O redirecionamento é automático (Redirect nos layouts dos grupos).
    } catch (e) {
      setErroGeral(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  }

  const campos = (
    <>
      <Campo
        icone="mail-outline"
        placeholder="E-mail"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        erro={erros.email}
        returnKeyType="next"
      />
      <Campo
        icone="lock-closed-outline"
        placeholder="Senha"
        value={senha}
        onChangeText={setSenha}
        senha
        autoComplete="current-password"
        textContentType="password"
        erro={erros.senha}
        onSubmitEditing={aoEntrar}
        returnKeyType="go"
        style={{ marginBottom: espaco.sm }}
      />
      <Link href="/recuperar-senha" style={styles.esqueci}>
        Esqueceu sua senha?
      </Link>
    </>
  );

  if (desktop) {
    return (
      <LayoutEntrada>
        <Text style={styles.titulo}>Bem-vindo de volta!</Text>
        <Text style={styles.subtitulo}>Entre na sua conta para continuar seus estudos.</Text>
        {erroGeral ? <Aviso>{erroGeral}</Aviso> : null}
        {campos}
        <Botao titulo="Entrar" iconeDireita="arrow-forward" onPress={aoEntrar} carregando={enviando} style={{ marginTop: espaco.xl }} />
        <View style={styles.rodape}>
          <Text style={styles.rodapeTexto}>Não tem uma conta? </Text>
          <Link href="/cadastro" style={styles.link}>
            Criar conta
          </Link>
        </View>
      </LayoutEntrada>
    );
  }

  return (
    <LayoutEntrada>
      {erroGeral ? <Aviso>{erroGeral}</Aviso> : null}
      <Botao titulo="Entrar" icone="person" onPress={aoEntrar} carregando={enviando} grande />
      <Botao titulo="Criar conta" icone="add" variante="contorno" grande onPress={() => router.push('/cadastro')} style={{ marginTop: espaco.md }} />
      <View style={styles.divisor}>
        <View style={styles.linha} />
        <Text style={styles.ou}>ou</Text>
        <View style={styles.linha} />
      </View>
      <Text style={styles.dicaCelular}>Já tem conta? Preencha e toque em Entrar.</Text>
      {campos}
    </LayoutEntrada>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: 30, fontWeight: '800', color: cores.texto, letterSpacing: -0.8 },
  subtitulo: { fontSize: 16, color: cores.textoSecundario, marginTop: 6, marginBottom: espaco.xl },
  esqueci: { alignSelf: 'flex-end', color: cores.primaria, fontWeight: '700', fontSize: 14, textDecorationLine: 'underline' },
  rodape: { flexDirection: 'row', justifyContent: 'center', marginTop: espaco.xl, flexWrap: 'wrap' },
  rodapeTexto: { color: cores.textoSecundario, fontSize: 15 },
  link: { color: cores.primaria, fontWeight: '800', fontSize: 15, textDecorationLine: 'underline' },
  divisor: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, marginVertical: espaco.xl },
  linha: { flex: 1, height: 1, backgroundColor: cores.lavandaForte },
  ou: { color: cores.textoSecundario, fontSize: 14 },
  dicaCelular: { fontSize: 13, color: cores.textoSuave, textAlign: 'center', marginTop: -espaco.md, marginBottom: espaco.md },
});
