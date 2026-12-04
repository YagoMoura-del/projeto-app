#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const arquivo = path.join(process.cwd(), '.env');
if (fs.existsSync(arquivo)) {
  for (const linha of fs.readFileSync(arquivo, 'utf8').split(/\r?\n/)) {
    const m = linha.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!m || linha.trim().startsWith('#')) continue;
    const valor = m[2].replace(/^(['"])(.*)\1$/, '$2');
    if (process.env[m[1]] === undefined) process.env[m[1]] = valor;
  }
}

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

const [comando, ...args] = process.argv.slice(2);
if (!comando) process.exit(0);
const filho = spawn(comando, args, { stdio: 'inherit', shell: true, env: process.env });
filho.on('exit', (codigo) => process.exit(codigo ?? 1));
