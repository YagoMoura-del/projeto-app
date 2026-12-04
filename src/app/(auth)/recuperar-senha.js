/** "Esqueceu sua senha?" — envia o link de redefinição por e-mail. */
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { Aviso, AvisoErro, Botao, Campo } from '@/components/ui';
import LayoutEntrada from '@/components/LayoutEntrada';
import { useAuth } from '@/contexts/AuthContext';
import { explicarErro } from '@/lib/erros';
import { cores, espaco } from '@/theme';
import { DISPLAY } from '@/components/web/base';

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RecuperarSenha() {
  const { recuperarSenha } = useAuth();
  const [email, setEmail] = useState('');
  const [erro, setErro] = useState('');
  const [erroGeral, setErroGeral] = useState(null);
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    if (!EMAIL_VALIDO.test(email.trim())) return setErro('Digite um e-mail válido.');
    setErro('');
    setErroGeral(null);
    setEnviando(true);
    try {
      await recuperarSenha(email);
      setEnviado(true);
    } catch (e) {
      setErroGeral(await explicarErro(e));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <LayoutEntrada>
      <Text style={styles.titulo}>Recuperar senha</Text>
      <Text style={styles.subtitulo}>Informe o e-mail da sua conta e enviaremos um link para criar uma nova senha.</Text>
      {enviado ? (
        <Aviso tipo="sucesso">Se existir uma conta com {email.trim()}, o link chega em instantes. Confira também o spam.</Aviso>
      ) : (
        <>
          <AvisoErro erro={erroGeral} />
          <Campo icone="mail-outline" placeholder="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" erro={erro} onSubmitEditing={enviar} />
          <Botao titulo="Enviar link" iconeDireita="arrow-forward" onPress={enviar} carregando={enviando} />
        </>
      )}
      <View style={styles.rodape}>
        <Link href="/login" style={styles.link}>
          Voltar para o login
        </Link>
      </View>
    </LayoutEntrada>
  );
}

const styles = StyleSheet.create({
  titulo: { fontFamily: DISPLAY, fontSize: 28, fontWeight: '800', color: cores.texto, letterSpacing: -0.8 },
  subtitulo: { fontSize: 15, color: cores.textoSecundario, marginTop: 6, marginBottom: espaco.xl, lineHeight: 22 },
  rodape: { alignItems: 'center', marginTop: espaco.xl },
  link: { color: cores.primaria, fontWeight: '800', fontSize: 15, textDecorationLine: 'underline' },
});
