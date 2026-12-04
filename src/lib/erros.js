/**
 * Tratamento de erros (RNF04 — mensagens claras para o aluno).
 *
 * Cada erro vira um objeto com:
 *   - codigo:   identificação curta (ex.: "AUTH-01") — ajuda o suporte/professor
 *               a saber exatamente o que aconteceu;
 *   - tipo:     categoria (login, conta, conexao, servidor, dados...);
 *   - titulo:   resumo em uma linha;
 *   - mensagem: o que aconteceu e o que fazer.
 *
 * Erros de conexão passam por um diagnóstico (diagnosticarConexao) que
 * separa "você está sem internet" de "o servidor do RevisãoTech não respondeu".
 */

// Endereço e chave pública do servidor, informados por lib/supabase.js
// (assim este arquivo não depende de nada e pode ser testado sozinho).
let SUPABASE_URL = null;
let SUPABASE_CHAVE = null;
export function configurarServidor({ url, chave }) {
  SUPABASE_URL = url || null;
  SUPABASE_CHAVE = chave || null;
}
const NA_WEB = typeof document !== 'undefined';

/* ------------------------------------------------------------------ */
/* Catálogo de erros                                                    */
/* ------------------------------------------------------------------ */

export const ERROS = {
  // Login e conta
  CREDENCIAIS: { codigo: 'AUTH-01', tipo: 'login', titulo: 'E-mail ou senha incorretos', mensagem: 'Confira o e-mail e a senha e tente de novo. Esqueceu a senha? Use "Esqueceu sua senha?".' },
  EMAIL_NAO_CONFIRMADO: { codigo: 'AUTH-02', tipo: 'login', titulo: 'E-mail não confirmado', mensagem: 'Abra o link que enviamos para o seu e-mail (veja também o spam) e depois entre.' },
  CONTA_EXISTE: { codigo: 'AUTH-03', tipo: 'conta', titulo: 'Este e-mail já tem conta', mensagem: 'Já existe uma conta com este e-mail. Toque em "Entrar" ou recupere a senha.' },
  SENHA_FRACA: { codigo: 'AUTH-04', tipo: 'conta', titulo: 'Senha muito fraca', mensagem: 'Use pelo menos 6 caracteres.' },
  EMAIL_INVALIDO: { codigo: 'AUTH-05', tipo: 'conta', titulo: 'E-mail inválido', mensagem: 'Digite um e-mail válido, como nome@exemplo.com.' },
  MUITAS_TENTATIVAS: { codigo: 'AUTH-06', tipo: 'limite', titulo: 'Muitas tentativas seguidas', mensagem: 'Por segurança, aguarde um minuto e tente novamente.' },
  LIMITE_EMAILS: { codigo: 'AUTH-07', tipo: 'limite', titulo: 'Limite de e-mails atingido', mensagem: 'Enviamos muitos e-mails nesta hora. Aguarde alguns minutos e tente de novo.' },
  SESSAO_EXPIRADA: { codigo: 'AUTH-08', tipo: 'sessao', titulo: 'Sua sessão expirou', mensagem: 'Por segurança, entre novamente na sua conta.' },
  LINK_INVALIDO: { codigo: 'AUTH-09', tipo: 'sessao', titulo: 'Link expirado ou já usado', mensagem: 'Peça um novo link em "Esqueceu sua senha?".' },
  EMAIL_NAO_ENVIADO: { codigo: 'AUTH-11', tipo: 'conta', titulo: 'Não foi possível enviar o e-mail', mensagem: 'O servidor de e-mails do RevisãoTech ainda não está liberado para este endereço. Fale com o responsável pelo app.' },
  CONTA_BLOQUEADA: { codigo: 'AUTH-10', tipo: 'conta', titulo: 'Conta indisponível', mensagem: 'Esta conta foi desativada ou não existe mais.' },

  // Conexão e servidor
  SEM_INTERNET: { codigo: 'NET-01', tipo: 'conexao', titulo: 'Você está sem internet', mensagem: 'Seu aparelho não está conectado. Verifique o Wi-Fi ou os dados móveis e tente de novo.' },
  SERVIDOR_FORA: { codigo: 'NET-02', tipo: 'servidor', titulo: 'Servidor do RevisãoTech indisponível', mensagem: 'Sua internet funciona, mas o servidor do app não respondeu. Ele pode estar em manutenção (ou pausado) ou bloqueado por esta rede. Tente em alguns minutos ou use outra rede.' },
  TEMPO_ESGOTADO: { codigo: 'NET-03', tipo: 'conexao', titulo: 'O servidor demorou demais', mensagem: 'A conexão está lenta ou instável. Tente novamente.' },
  CONEXAO_OSCILOU: { codigo: 'NET-04', tipo: 'conexao', titulo: 'A conexão falhou por um instante', mensagem: 'O servidor está no ar agora. Tente novamente.' },
  ERRO_SERVIDOR: { codigo: 'SRV-01', tipo: 'servidor', titulo: 'Erro no servidor', mensagem: 'O servidor encontrou um problema ao processar o pedido. Tente novamente em instantes.' },
  CONFIG_AUSENTE: { codigo: 'CFG-01', tipo: 'configuracao', titulo: 'App sem configuração do servidor', mensagem: 'As chaves do Supabase não foram encontradas (.env / variáveis da Vercel).' },

  // Dados
  SEM_PERMISSAO: { codigo: 'DB-01', tipo: 'dados', titulo: 'Sem permissão', mensagem: 'Você não tem permissão para esta ação. Entre novamente e tente de novo.' },
  DADO_INVALIDO: { codigo: 'DB-02', tipo: 'dados', titulo: 'Dado fora do formato', mensagem: 'Algum campo está fora do formato esperado. Revise e tente de novo.' },
  VINCULO_QUEBRADO: { codigo: 'DB-03', tipo: 'dados', titulo: 'Item não existe mais', mensagem: 'Este item está ligado a algo que foi apagado. Atualize a tela.' },
  DATA_FUTURA: { codigo: 'DB-04', tipo: 'dados', titulo: 'Data inválida', mensagem: 'A data de estudo não pode estar no futuro.' },
  DUPLICADO: { codigo: 'DB-05', tipo: 'dados', titulo: 'Já existe', mensagem: 'Já existe um item igual a este.' },

  DESCONHECIDO: { codigo: 'ERR-00', tipo: 'desconhecido', titulo: 'Algo deu errado', mensagem: 'Tente novamente. Se continuar, informe o código abaixo.' },
};

// Códigos do Supabase Auth (error.code) → nosso catálogo
const POR_CODIGO_SUPABASE = {
  invalid_credentials: ERROS.CREDENCIAIS,
  email_not_confirmed: ERROS.EMAIL_NAO_CONFIRMADO,
  user_already_exists: ERROS.CONTA_EXISTE,
  email_exists: ERROS.CONTA_EXISTE,
  weak_password: ERROS.SENHA_FRACA,
  email_address_invalid: ERROS.EMAIL_INVALIDO,
  validation_failed: ERROS.EMAIL_INVALIDO,
  over_request_rate_limit: ERROS.MUITAS_TENTATIVAS,
  over_email_send_rate_limit: ERROS.LIMITE_EMAILS,
  session_expired: ERROS.SESSAO_EXPIRADA,
  session_not_found: ERROS.SESSAO_EXPIRADA,
  refresh_token_not_found: ERROS.SESSAO_EXPIRADA,
  refresh_token_already_used: ERROS.SESSAO_EXPIRADA,
  bad_jwt: ERROS.SESSAO_EXPIRADA,
  otp_expired: ERROS.LINK_INVALIDO,
  flow_state_expired: ERROS.LINK_INVALIDO,
  user_banned: ERROS.CONTA_BLOQUEADA,
  user_not_found: ERROS.CONTA_BLOQUEADA,
  email_address_not_authorized: ERROS.EMAIL_NAO_ENVIADO,
  // Códigos do Postgres (PostgREST)
  42501: ERROS.SEM_PERMISSAO,
  23514: ERROS.DADO_INVALIDO,
  23503: ERROS.VINCULO_QUEBRADO,
  23505: ERROS.DUPLICADO,
  '22P02': ERROS.DADO_INVALIDO,
  PGRST301: ERROS.SESSAO_EXPIRADA,
  PGRST116: ERROS.VINCULO_QUEBRADO, // item não encontrado (apagado em outro aparelho)
};

// Plano B: reconhecer pelo texto da mensagem
const POR_TEXTO = [
  [/invalid login credentials/i, ERROS.CREDENCIAIS],
  [/email not confirmed/i, ERROS.EMAIL_NAO_CONFIRMADO],
  [/user already registered|already been registered/i, ERROS.CONTA_EXISTE],
  [/password should be at least|weak.?password/i, ERROS.SENHA_FRACA],
  [/unable to validate email|invalid email|email address .* is invalid/i, ERROS.EMAIL_INVALIDO],
  [/email address not authorized|not authorized to send/i, ERROS.EMAIL_NAO_ENVIADO],
  [/email rate limit|over_email_send/i, ERROS.LIMITE_EMAILS],
  [/rate limit|too many requests|security purposes/i, ERROS.MUITAS_TENTATIVAS],
  [/abort|timed? ?out|tempo esgotado/i, ERROS.TEMPO_ESGOTADO],
  [/failed to fetch|network request failed|networkerror|load failed|fetch failed|network error/i, ERROS.SEM_INTERNET],
  [/jwt expired|invalid jwt|refresh token|session.*(missing|expired)/i, ERROS.SESSAO_EXPIRADA],
  [/row-level security|permission denied/i, ERROS.SEM_PERMISSAO],
  [/data de estudo não pode estar no futuro/i, ERROS.DATA_FUTURA],
  [/violates check constraint/i, ERROS.DADO_INVALIDO],
  [/violates foreign key/i, ERROS.VINCULO_QUEBRADO],
  [/duplicate key/i, ERROS.DUPLICADO],
  [/supabase não configurado|missing supabase/i, ERROS.CONFIG_AUSENTE],
];

/** Erro de rede (requisição nem foi respondida)? */
function ehErroDeRede(erro) {
  return (
    erro?.name === 'AuthRetryableFetchError' ||
    (erro?.name === 'TypeError' && /fetch|network/i.test(erro?.message || '')) ||
    erro?.status === 0
  );
}

/**
 * Classifica um erro de forma síncrona (sem testar a conexão).
 * Retorna { codigo, tipo, titulo, mensagem, detalhe }.
 */
export function descreverErro(erro, padrao) {
  if (!erro) return { ...ERROS.DESCONHECIDO, ...(padrao ? { titulo: padrao } : null) };
  const texto = typeof erro === 'string' ? erro : erro.message || erro.error_description || '';
  const status = typeof erro === 'object' ? Number(erro.status) || 0 : 0;
  const detalhe = [erro.name, erro.code, status || null].filter(Boolean).join(' · ') || undefined;

  if (erro?.name === 'AbortError') return { ...ERROS.TEMPO_ESGOTADO, detalhe };

  const porCodigo = erro?.code != null && POR_CODIGO_SUPABASE[erro.code];
  if (porCodigo) return { ...porCodigo, detalhe };

  // Servidor respondeu com erro 5xx (540 = projeto Supabase pausado)
  if (status >= 500) return { ...(status === 540 || status === 503 ? ERROS.SERVIDOR_FORA : ERROS.ERRO_SERVIDOR), detalhe };

  for (const [regex, info] of POR_TEXTO) if (regex.test(texto)) return { ...info, detalhe };

  if (ehErroDeRede(erro)) return { ...ERROS.SEM_INTERNET, detalhe };
  if (status === 429) return { ...ERROS.MUITAS_TENTATIVAS, detalhe };
  if (status === 401 || status === 403) return { ...ERROS.SEM_PERMISSAO, detalhe };

  return {
    ...ERROS.DESCONHECIDO,
    ...(padrao ? { titulo: padrao } : null),
    codigo: status ? `ERR-${status}` : ERROS.DESCONHECIDO.codigo,
    detalhe,
  };
}

/** Junta título, mensagem e código num texto só. */
export function formatarErro(d) {
  return `${d.titulo}. ${d.mensagem} (código ${d.codigo})`;
}

/** Texto único (com código) — usado em toasts e telas de erro. */
export function mensagemDeErro(erro, padrao) {
  return formatarErro(descreverErro(erro, padrao));
}

/* ------------------------------------------------------------------ */
/* Diagnóstico de conexão                                               */
/* ------------------------------------------------------------------ */

async function comTempo(promessa, ms) {
  let id;
  const limite = new Promise((_, rej) => {
    id = setTimeout(() => rej(Object.assign(new Error('tempo esgotado'), { name: 'AbortError' })), ms);
  });
  try {
    return await Promise.race([promessa, limite]);
  } finally {
    clearTimeout(id);
  }
}

/**
 * Descobre se o problema é a internet do aparelho ou o servidor.
 * 1) Pergunta ao servidor (Supabase) se está vivo.
 * 2) Se ele não responder, testa um site sempre disponível (Google).
 */
export async function diagnosticarConexao() {
  if (!SUPABASE_URL) return ERROS.CONFIG_AUSENTE;
  try {
    const r = await comTempo(fetch(`${SUPABASE_URL}/auth/v1/health`, { headers: { apikey: SUPABASE_CHAVE } }), 5000);
    if (r.ok) return ERROS.CONEXAO_OSCILOU;
    return { ...ERROS.SERVIDOR_FORA, detalhe: `health ${r.status}` };
  } catch {
    // o servidor não respondeu: a internet funciona?
  }
  try {
    await comTempo(
      fetch('https://www.gstatic.com/generate_204', NA_WEB ? { mode: 'no-cors', cache: 'no-store' } : { cache: 'no-store' }),
      4000
    );
    return ERROS.SERVIDOR_FORA;
  } catch {
    return ERROS.SEM_INTERNET;
  }
}

/**
 * Versão completa: classifica e, se for problema de conexão, faz o
 * diagnóstico para dizer exatamente o que está errado.
 */
export async function explicarErro(erro, padrao) {
  const d = descreverErro(erro, padrao);
  if (d.tipo === 'conexao' || d.tipo === 'servidor') {
    const diag = await diagnosticarConexao();
    return { ...diag, detalhe: d.detalhe };
  }
  return d;
}
