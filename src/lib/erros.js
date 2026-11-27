/**
 * Converte erros técnicos (Supabase, rede, Postgres) em mensagens claras
 * para o aluno (RNF04 — tratamento amigável de erros).
 */
const MAPA = [
  [/invalid login credentials/i, 'E-mail ou senha incorretos.'],
  [/email not confirmed/i, 'Confirme seu e-mail antes de entrar. Verifique sua caixa de entrada (e o spam).'],
  [/user already registered|already been registered/i, 'Este e-mail já possui uma conta. Tente entrar.'],
  [/password should be at least|weak.?password/i, 'A senha precisa ter pelo menos 6 caracteres.'],
  [/unable to validate email|invalid email|email address .* is invalid/i, 'Digite um e-mail válido.'],
  [/rate limit|too many requests|security purposes/i, 'Muitas tentativas seguidas. Aguarde um minuto e tente novamente.'],
  [/failed to fetch|network request failed|networkerror|load failed|fetch failed/i, 'Sem conexão com o servidor. Verifique sua internet e tente novamente.'],
  [/jwt expired|invalid jwt|refresh token/i, 'Sua sessão expirou. Entre novamente.'],
  [/row-level security|permission denied/i, 'Você não tem permissão para realizar esta ação.'],
  [/data de estudo não pode estar no futuro/i, 'A data de estudo não pode estar no futuro.'],
  [/violates check constraint/i, 'Algum dado está fora do formato esperado. Revise os campos.'],
  [/violates foreign key/i, 'Este item está vinculado a um registro que não existe mais. Atualize a tela.'],
];

export function mensagemDeErro(erro, padrao = 'Algo deu errado. Tente novamente.') {
  if (!erro) return padrao;
  const texto = typeof erro === 'string' ? erro : erro.message || erro.error_description || '';
  for (const [regex, mensagem] of MAPA) {
    if (regex.test(texto)) return mensagem;
  }
  return padrao;
}
