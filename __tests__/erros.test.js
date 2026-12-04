import { configurarServidor, descreverErro, diagnosticarConexao, explicarErro, mensagemDeErro, ERROS } from '@/lib/erros';

const erroAuth = (props) => Object.assign(new Error(props.message || 'erro'), props);

describe('descreverErro — identifica o tipo do problema', () => {
  test('senha errada (código do Supabase)', () => {
    const d = descreverErro(erroAuth({ name: 'AuthApiError', code: 'invalid_credentials', status: 400, message: 'Invalid login credentials' }));
    expect(d.codigo).toBe('AUTH-01');
    expect(d.tipo).toBe('login');
  });

  test('senha errada (só pelo texto, versões antigas)', () => {
    expect(descreverErro(new Error('Invalid login credentials')).codigo).toBe('AUTH-01');
  });

  test('e-mail não confirmado', () => {
    expect(descreverErro(erroAuth({ code: 'email_not_confirmed' })).codigo).toBe('AUTH-02');
  });

  test('conta já existe', () => {
    expect(descreverErro(new Error('User already registered')).codigo).toBe('AUTH-03');
  });

  test('e-mail não autorizado (servidor de e-mail padrão do Supabase)', () => {
    expect(descreverErro(erroAuth({ status: 400, message: 'Email address not authorized' })).codigo).toBe('AUTH-11');
  });

  test('muitas tentativas (429)', () => {
    expect(descreverErro(erroAuth({ status: 429, message: 'x' })).codigo).toBe('AUTH-06');
    expect(descreverErro(erroAuth({ code: 'over_email_send_rate_limit' })).codigo).toBe('AUTH-07');
  });

  test('sem resposta do servidor = problema de conexão', () => {
    const d = descreverErro(erroAuth({ name: 'AuthRetryableFetchError', status: 0, message: 'Network request failed' }));
    expect(d.tipo).toBe('conexao');
  });

  test('projeto Supabase pausado (540) = servidor indisponível', () => {
    expect(descreverErro(erroAuth({ name: 'AuthRetryableFetchError', status: 540, message: '' })).codigo).toBe('NET-02');
  });

  test('erro 500 = erro no servidor', () => {
    expect(descreverErro(erroAuth({ status: 500, message: 'boom' })).codigo).toBe('SRV-01');
  });

  test('tempo esgotado', () => {
    expect(descreverErro(Object.assign(new Error('aborted'), { name: 'AbortError' })).codigo).toBe('NET-03');
  });

  test('erros do banco (Postgres)', () => {
    expect(descreverErro(erroAuth({ code: '42501', message: 'new row violates row-level security' })).codigo).toBe('DB-01');
    expect(descreverErro(new Error('A data de estudo não pode estar no futuro')).codigo).toBe('DB-04');
  });

  test('erro desconhecido mantém o código HTTP para identificação', () => {
    const d = descreverErro(erroAuth({ status: 418, message: 'teapot' }));
    expect(d.codigo).toBe('ERR-418');
    expect(d.tipo).toBe('desconhecido');
  });

  test('mensagemDeErro sempre inclui o código', () => {
    expect(mensagemDeErro(new Error('Invalid login credentials'))).toMatch(/\(código AUTH-01\)$/);
    expect(mensagemDeErro(new Error('???'), 'Não foi possível salvar')).toMatch(/^Não foi possível salvar\./);
  });
});

describe('diagnosticarConexao — internet x servidor', () => {
  const fetchOriginal = global.fetch;
  afterEach(() => {
    global.fetch = fetchOriginal;
  });
  beforeEach(() => configurarServidor({ url: 'https://exemplo.supabase.co', chave: 'chave' }));

  test('servidor no ar → foi só uma oscilação', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200 });
    expect((await diagnosticarConexao()).codigo).toBe('NET-04');
  });

  test('servidor responde com erro (pausado) → servidor indisponível', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 540 });
    expect((await diagnosticarConexao()).codigo).toBe('NET-02');
  });

  test('servidor não responde, mas a internet funciona → servidor indisponível', async () => {
    global.fetch = jest.fn((url) => (String(url).includes('supabase') ? Promise.reject(new TypeError('Network request failed')) : Promise.resolve({ ok: true, status: 204 })));
    expect((await diagnosticarConexao()).codigo).toBe('NET-02');
  });

  test('nada responde → sem internet', async () => {
    global.fetch = jest.fn().mockRejectedValue(new TypeError('Network request failed'));
    expect((await diagnosticarConexao()).codigo).toBe('NET-01');
  });

  test('sem configuração do servidor', async () => {
    configurarServidor({ url: null, chave: null });
    expect(await diagnosticarConexao()).toEqual(ERROS.CONFIG_AUSENTE);
  });

  test('explicarErro só diagnostica erros de conexão', async () => {
    global.fetch = jest.fn().mockRejectedValue(new TypeError('Network request failed'));
    expect((await explicarErro(new Error('Invalid login credentials'))).codigo).toBe('AUTH-01');
    expect(global.fetch).not.toHaveBeenCalled();
    expect((await explicarErro(new TypeError('Network request failed'))).codigo).toBe('NET-01');
  });
});
