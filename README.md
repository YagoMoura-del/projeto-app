# RevisãoTech

Aplicativo de estudos feito como projeto final do curso técnico em Desenvolvimento de Sistemas.

O aluno registra o que estudou e o app marca as revisões para 1, 7 e 30 dias depois. Também tem um Pomodoro, uma tela de progresso, medalhas e a coruja Revi, que explica o app no primeiro acesso.

Site: https://projeto-app-mmv2.vercel.app

## Tecnologias

- React Native com Expo (site e celular com o mesmo código)
- Supabase (banco de dados, login e fotos de perfil)
- Vercel (site publicado)

## Como rodar

1. Instale o Node.js.
2. Copie o arquivo `.env.example` para `.env` e coloque a URL e a chave pública do Supabase.
3. No terminal, dentro da pasta do projeto:

```
npm install
npm run web
```

Para abrir no celular com o Expo Go:

```
npm run celular
```

## Banco de dados

O arquivo `supabase/schema.sql` cria as tabelas. É só colar no SQL Editor do Supabase e executar.

## Pastas

```
src/
  app/          telas (cada arquivo é uma tela)
  components/   partes das telas
  lib/          funções de apoio, login e configurações
  services/     acesso ao banco de dados
  theme.js      cores do app
```
