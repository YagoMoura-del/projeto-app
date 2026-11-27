/**
 * Autenticação (RF01) com Supabase Auth: cadastro, login e logout.
 * RN01 (e-mail único) e RNF04 (senha com hash bcrypt) são garantidos pelo Supabase Auth.
 * Mantém a sessão em memória e escuta mudanças (login, logout, token renovado).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { supabase } from '@/lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;

    // 1) Recupera a sessão salva (persistência — RF01)
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (ativo) setSession(data.session);
      })
      .finally(() => ativo && setCarregando(false));

    // 2) Fica ouvindo mudanças de estado
    const { data } = supabase.auth.onAuthStateChange((_evento, novaSessao) => {
      setSession(novaSessao);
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
        emailRedirectTo: Platform.OS === 'web' ? window.location.origin : undefined,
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
      redirectTo: Platform.OS === 'web' ? `${window.location.origin}/redefinir-senha` : undefined,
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

  const valor = useMemo(
    () => ({
      session,
      usuario: session?.user ?? null,
      nome: session?.user?.user_metadata?.nome || session?.user?.email?.split('@')[0] || '',
      carregando,
      entrar,
      cadastrar,
      sair,
      recuperarSenha,
      redefinirSenha,
      atualizarNome,
    }),
    [session, carregando, entrar, cadastrar, sair, recuperarSenha, redefinirSenha, atualizarNome]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth precisa estar dentro de <AuthProvider>');
  return ctx;
}
