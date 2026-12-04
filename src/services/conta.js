/**
 * Direitos do titular dos dados — LGPD (RNF03):
 * portabilidade (exportar) e eliminação (excluir conta).
 */
import { supabase } from '@/lib/supabase';
import { apagarFotosDoUsuario } from '@/services/fotoPerfil';

/** Reúne todos os dados do usuário em um objeto JSON. */
export async function exportarMeusDados(usuario) {
  const tabelas = ['materias', 'conteudos', 'revisoes', 'sessoes_estudo'];
  const resultados = await Promise.all(tabelas.map((t) => supabase.from(t).select('*')));
  const dados = {};
  resultados.forEach(({ data, error }, i) => {
    if (error) throw error;
    dados[tabelas[i]] = data;
  });
  return {
    exportado_em: new Date().toISOString(),
    usuario: { id: usuario.id, email: usuario.email, nome: usuario.user_metadata?.nome, criado_em: usuario.created_at },
    ...dados,
  };
}

/** Apaga a conta e, em cascata, todos os dados (função excluir_minha_conta no banco). */
export async function excluirMinhaConta() {
  // Apaga antes a foto de perfil enviada (o Storage não apaga sozinho)
  const { data } = await supabase.auth.getUser();
  if (data?.user?.id) await apagarFotosDoUsuario(data.user.id).catch(() => {});
  const { error } = await supabase.rpc('excluir_minha_conta');
  if (error) throw error;
}
