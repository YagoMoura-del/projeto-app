import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { chegouPorLinkDeRecuperacao, supabase } from '@/lib/supabase';

const AuthContext = createContext(null);

const SITE_URL = process.env.EXPO_PUBLIC_SITE_URL || 'https://projeto-app-mmv2.vercel.app';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [carregando, setCarregando] = useState(true);

  const [recuperandoSenha, setRecuperandoSenha] = useState(chegouPorLinkDeRecuperacao);

  useEffect(() => {
    let ativo = true;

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

    const { data } = supabase.auth.onAuthStateChange((evento, novaSessao) => {
      setSession(novaSessao);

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

  const cadastrar = useCallback(async (nome, email, senha) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password: senha,
      options: {
        data: { nome: nome.trim(), consentimento_lgpd_em: new Date().toISOString() },
        emailRedirectTo: Platform.OS === 'web' ? window.location.origin : SITE_URL,
      },
    });
    if (error) throw error;

    if (data.user && data.user.identities?.length === 0) {
      throw new Error('User already registered');
    }
    return { precisaConfirmar: !data.session };
  }, []);

  const sair = useCallback(async () => {
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    if (error) {
      setSession(null);
    }
  }, []);

  const recuperarSenha = useCallback(async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${Platform.OS === 'web' ? window.location.origin : SITE_URL}/redefinir-senha`,
    });
    if (error) throw error;
  }, []);

  const redefinirSenha = useCallback(async (novaSenha) => {
    const { error } = await supabase.auth.updateUser({ password: novaSenha });
    if (error) throw error;
  }, []);

  const atualizarNome = useCallback(async (nome) => {
    const { data, error } = await supabase.auth.updateUser({ data: { nome: nome.trim() } });
    if (error) throw error;
    setSession((s) => (s ? { ...s, user: data.user } : s));
  }, []);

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
