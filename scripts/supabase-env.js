#!/usr/bin/env node
/**
 * Prepara as variáveis do Supabase e executa o comando recebido.
 * Funciona no Windows, macOS, Linux e na Vercel.
 *
 *   node scripts/supabase-env.js expo start --web
 *
 * Por quê: a integração Supabase da Vercel cria variáveis no padrão Next.js
 * (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY...), e o
 * "vercel env pull" grava esses nomes no .env. O Expo só coloca no app
 * variáveis com prefixo EXPO_PUBLIC_, então copiamos para esses nomes
 * APENAS os valores públicos (URL e chave anon/publishable).
 * A chave secreta (SUPABASE_SECRET_KEY / service_role) nunca é usada.
 */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

// 1) Lê o .env local, se existir (na Vercel as variáveis já vêm do painel).
//    Variáveis já definidas no ambiente têm prioridade sobre o arquivo.
const arquivo = path.join(process.cwd(), '.env');
if (fs.existsSync(arquivo)) {
  for (const linha of fs.readFileSync(arquivo, 'utf8').split(/\r?\n/)) {
    const m = linha.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!m || linha.trim().startsWith('#')) continue;
    const valor = m[2].replace(/^(['"])(.*)\1$/, '$2');
    if (process.env[m[1]] === undefined) process.env[m[1]] = valor;
  }
}

// 2) Escolhe os valores públicos (prioridade: EXPO_PUBLIC → NEXT_PUBLIC → SUPABASE_)
const primeiro = (...nomes) => nomes.map((n) => process.env[n]).find((v) => v && v.trim());

const url = primeiro('EXPO_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_URL', 'SUPABASE_URL');
const chave = primeiro(
  'EXPO_PUBLIC_SUPABASE_ANON_KEY',
  'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
  'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'SUPABASE_PUBLISHABLE_KEY',
  'SUPABASE_ANON_KEY'
);

if (url && chave) {
  process.env.EXPO_PUBLIC_SUPABASE_URL = url;
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = chave;
  console.log(`✅ Supabase configurado: ${url}`);
} else {
  console.warn("⚠️  Variáveis do Supabase não encontradas. O app vai abrir a tela 'Configuração do Supabase ausente'.");
  console.warn('    Local: crie o .env (cp .env.example .env  ou  vercel env pull .env).');
  console.warn('    Vercel: conecte a integração Supabase ao projeto (ou cadastre EXPO_PUBLIC_*) e faça Redeploy.');
}

// 3) Executa o comando pedido (ex.: expo start --web)
const [comando, ...args] = process.argv.slice(2);
if (!comando) process.exit(0);
const filho = spawn(comando, args, { stdio: 'inherit', shell: true, env: process.env });
filho.on('exit', (codigo) => process.exit(codigo ?? 1));
