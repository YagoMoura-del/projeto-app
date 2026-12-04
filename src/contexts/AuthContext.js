/**
 * Autenticação (RF01) com Supabase Auth: cadastro, login e logout.
 * RN01 (e-mail único) e RNF04 (senha com hash bcrypt) são garantidos pelo Supabase Auth.
 * Mantém a sessão em memória e escuta mudanças (login, logout, token renovado).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { chegouPorLinkDeRecuperacao, supabase } from '@/lib/supabase';

const AuthContext = createContext(null);

// Endereço público do site (Vercel). Usado nos links enviados por e-mail
// quando o pedido vem do app no celular.
const SITE_URL = process.env.EXPO_PUBLIC_SITE_URL || 'https://projeto-app-mmv2.vercel.app';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [carregando, setCarregando] = useState(true);
  // true quando o aluno abriu o link de recuperação de senha do e-mail
  const [recuperandoSenha, setRecuperandoSenha] = useState(chegouPorLinkDeRecuperacao);

  useEffect(() => {
    let ativo = true;

    // 1) Recupera a sessão salva (persistência — RF01)
    // Se a sessão guardada estiver inválida (ex.: o app ficou dias sem abrir,
    // ou o servidor foi pausado/restaurado), o Supabase devolve "Invalid
    // Refresh Token". Nesse caso limpamos a sessão local e o aluno só
    // precisa entrar de novo — em vez de o app ficar com uma sessão quebrada.
    supabase.auth
      .getSession()
      .then(async ({ data, error }) => {
        if (error) {
          await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
          if (ativo) setSession(null);
          return;
        }
        if (ativo) setSession(data.session);
      })
      .catch(async () => {
        await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
        if (ativo) setSession(null);
      })
      .finally(() => ativo && setCarregando(false));

    // 2) Fica ouvindo mudanças de estado
    const { data } = supabase.auth.onAuthStateChange((evento, novaSessao) => {
      setSession(novaSessao);
      // Link de "Esqueceu sua senha?": venha de onde vier (pedido pelo app no
      // celular ou pelo site), leva para a tela de criar a nova senha.
      if (evento === 'PASSWORD_RECOVERY') setRecuperandoSenha(true);
    });

    return () => {
      ativo = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const entrar = useCallback(async (email, senha) => {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password: senha,
    });
    if (error) throw error;
  }, []);

  /** Retorna `{ precisaConfirmar }` quando o Supabase exige confirmação de e-mail. */
  const cadastrar = useCallback(async (nome, email, senha) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password: senha,
      options: {
        // Registro do consentimento (LGPD) junto aos dados da conta
        data: { nome: nome.trim(), consentimento_lgpd_em: new Date().toISOString() },
        emailRedirectTo: Platform.OS === 'web' ? window.location.origin : SITE_URL,
      },
    });
    if (error) throw error;
    // Quando o e-mail já existe e a confirmação está ligada, o Supabase devolve
    // um usuário sem identidades (para não revelar quem tem conta).
    if (data.user && data.user.identities?.length === 0) {
      throw new Error('User already registered');
    }
    return { precisaConfirmar: !data.session };
  }, []);

  /** Logout: encerra a sessão e limpa o armazenamento local. */
  const sair = useCallback(async () => {
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    if (error) {
      // Mesmo offline, garantimos a limpeza do estado local.
      setSession(null);
    }
  }, []);

  /** "Esqueceu sua senha?": envia o link de redefinição por e-mail. */
  const recuperarSenha = useCallback(async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      // No celular o link abre no navegador: mandamos para a página do site.
      redirectTo: `${Platform.OS === 'web' ? window.location.origin : SITE_URL}/redefinir-senha`,
    });
    if (error) throw error;
  }, []);

  /** Define a nova senha (o link do e-mail já abre uma sessão de recuperação). */
  const redefinirSenha = useCallback(async (novaSenha) => {
    const { error } = await supabase.auth.updateUser({ password: novaSenha });
    if (error) throw error;
  }, []);

  /** Editar perfil: atualiza o nome exibido no app. */
  const atualizarNome = useCallback(async (nome) => {
    const { data, error } = await supabase.auth.updateUser({ data: { nome: nome.trim() } });
    if (error) throw error;
    setSession((s) => (s ? { ...s, user: data.user } : s));
  }, []);

  // Depois de trocar a foto: guarda o usuário atualizado que o Supabase devolveu
  const atualizarUsuario = useCallback((user) => {
    setSession((s) => (s && user ? { ...s, user } : s));
  }, []);

  const valor = useMemo(
    () => ({
      session,
      usuario: session?.user ?? null,
      nome: session?.user?.user_metadata?.nome || session?.user?.email?.split('@')[0] || '',
      carregando,
      recuperandoSenha,
      concluirRecuperacao: () => setRecuperandoSenha(false),
      entrar,
      cadastrar,
      sair,
      recuperarSenha,
      redefinirSenha,
      atualizarNome,
      atualizarUsuario,
      // Foto de perfil: endereço da foto enviada ou id da corujinha escolhida
      foto: { url: session?.user?.user_metadata?.avatar_url || null, avatar: session?.user?.user_metadata?.avatar || null },
    }),
    [session, carregando, recuperandoSenha, entrar, cadastrar, sair, recuperarSenha, redefinirSenha, atualizarNome, atualizarUsuario]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth precisa estar dentro de <AuthProvider>');
  return ctx;
}
