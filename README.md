<div align="center">

# 🔁 RevisãoTech

**Estude uma vez. Lembre para sempre.**
Revisão espaçada (+1 · +7 · +30 dias), cronômetro Pomodoro com tempo líquido e painel de desempenho, em um único app para celular e web.

`React Native (Expo)` · `Expo Router` · `Supabase (PostgreSQL + Auth + RLS)` · `Vercel` · `Jest`

Documento de Visão v1.0 · MVP

</div>

---

## 📌 Sumário

1. [Problema e solução](#-problema-e-solução)
2. [Telas](#-telas)
3. [Arquitetura](#-arquitetura)
4. [Modelo de dados (DER)](#-modelo-de-dados-der)
5. [Rastreabilidade: requisitos × código](#-rastreabilidade-requisitos--código)
6. [Matriz de riscos: como o app mitiga](#-matriz-de-riscos-como-o-app-mitiga)
7. [Como rodar localmente](#-como-rodar-localmente)
8. [Deploy na Vercel](#-deploy-na-vercel)
9. [Testes](#-testes)
10. [Decisões técnicas](#-decisões-técnicas)
11. [Fora do escopo do MVP](#-fora-do-escopo-do-mvp)

---

## 🎯 Problema e solução

| Elemento | Descrição |
|---|---|
| **O problema de** | Desorganização acadêmica, esquecimento de conteúdos estudados e falta de controle de tempo. |
| **Afeta** | Estudantes de cursos técnicos, vestibulandos, concurseiros e candidatos a certificações. |
| **Cujo impacto é** | Baixa retenção, acúmulo de matéria atrasada, ansiedade e desempenho abaixo do esperado. |
| **Uma boa solução seria** | Um app unificado que agenda sozinho as revisões espaçadas (1, 7 e 30 dias) e integra um Pomodoro para gestão de foco. |

**O que o RevisãoTech entrega:**

| Recurso | Como funciona |
|---|---|
| **Motor de revisão espaçada** | Ao registrar um conteúdo e a data em que foi estudado, o banco cria 3 revisões em +1, +7 e +30 dias corridos. |
| **Painel diário** | A tela inicial separa as revisões **Atrasadas**, **Para hoje** e **Próximos 7 dias**. Nas listas do mesmo dia, os conteúdos difíceis aparecem primeiro. |
| **Conclusão com 1 toque** | Concluir registra a data de realização e leva a revisão para o histórico. O botão **Desfazer** corrige um toque errado. |
| **Pomodoro configurável** | Oferece foco, pausa curta e pausa longa (a cada 4 focos), predefinições prontas ou tempos personalizados e alerta sonoro. |
| **Tempo líquido** | Só focos concluídos são gravados. Pausas e focos interrompidos não contam. |
| **Desempenho** | Mostra pendências, taxa de revisões em dia, tempo da semana e o total, gráfico diário, conteúdos por dificuldade, matérias críticas, progresso por matéria, dias seguidos e histórico. |
| **LGPD** | Pede consentimento no cadastro, tem política de privacidade e permite exportar os dados (.json) e excluir a conta com tudo dentro. |

## 📱 Telas

| Painel de revisões | Concluir + desfazer | Registrar estudo | Conteúdos e agenda |
|:-:|:-:|:-:|:-:|
| ![Painel](docs/screenshots/painel.png) | ![Concluir](docs/screenshots/concluir-desfazer.png) | ![Registrar](docs/screenshots/registrar-estudo.png) | ![Conteúdos](docs/screenshots/conteudos.png) |

| Pomodoro | Personalizar Pomodoro | Desempenho | Histórico |
|:-:|:-:|:-:|:-:|
| ![Pomodoro](docs/screenshots/pomodoro.png) | ![Config](docs/screenshots/pomodoro-config.png) | ![Progresso](docs/screenshots/progresso.png) | ![Histórico](docs/screenshots/historico.png) |

| Login (celular) | Perfil, nível e conquistas |
|:-:|:-:|
| ![Cadastro](docs/screenshots/cadastro-lgpd.png) | ![Conta](docs/screenshots/conta-lgpd.png) |

**Versão desktop (mesmo código, exportado para web) — menu lateral, cartões de Pomodoro e progresso:**

![Desktop](docs/screenshots/desktop-painel.png)

## 🏗 Arquitetura

```
revisaotech/
├── src/
│   ├── app/                        # Rotas (Expo Router — cada arquivo é uma tela)
│   │   ├── _layout.js              # Provedores globais (Auth, Toast)
│   │   ├── privacidade.js          # Política de privacidade (pública)
│   │   ├── redefinir-senha.js      # Nova senha (link do e-mail "Esqueceu sua senha?")
│   │   ├── (auth)/                 # Boas-vindas (landing/abertura), login, cadastro, recuperar senha
│   │   └── (app)/                  # Área protegida → redireciona para "/login" sem sessão
│   │       ├── _layout.js          # Preferências + PomodoroProvider (o timer continua entre abas)
│   │       └── (tabs)/             # Menu lateral no desktop / barra inferior no celular
│   │           ├── index.js        # Visão geral: indicadores + fila (Todas/Atrasadas/Difícil/Próximas)
│   │           ├── materias.js     # Matérias e tópicos + "Registrar conteúdo" (desktop)
│   │           ├── pomodoro.js     # Cronômetro configurável + seu progresso
│   │           ├── progresso.js    # Progresso e histórico (7/30/90 dias, retenção)
│   │           ├── perfil.js       # Perfil, nível/XP, conquistas, configurações, LGPD
│   │           └── materia/
│   │               ├── nova.js     # Nova matéria / editar matéria
│   │               └── [id].js     # Tópicos da matéria + agenda de revisões
│   ├── components/                 # ui.js (design system), Navegacao.js (menu responsivo), Logo.js,
│   │                               # Ilustracao.js (SVGs), AnelTimer.js, LayoutEntrada.js, campos.js
│   ├── contexts/                   # AuthContext, PomodoroContext, ToastContext, PreferenciasContext
│   ├── hooks/useDados.js           # Carregando / erro / atualizar padronizados
│   ├── lib/                        # Regras puras e testáveis
│   │   ├── revisao.js              # ⭐ Motor 1-7-30 e painel (RN05, RF06)
│   │   ├── metricas.js             # Desempenho, histórico, sequência de dias
│   │   ├── datas.js                # Datas no fuso local, formato DD/MM/AAAA
│   │   ├── erros.js                # Erros técnicos → mensagens claras
│   │   └── supabase.js             # Cliente Supabase
│   ├── services/                   # Acesso ao banco (uma função por operação)
│   └── theme.js                    # Cores, espaçamentos, tipografia
├── supabase/
│   ├── schema.sql                  # Tabelas, FKs, triggers (motor de revisão), RLS, LGPD
│   └── testes_rls.sql              # Homologação automática do banco (15 verificações)
├── __tests__/                      # Testes unitários (Jest)
├── docs/                           # Checklist de testes, roteiro da apresentação, prints
├── scripts/supabase-env.js         # Adapta as variáveis da integração Supabase da Vercel para o Expo
├── vercel.json                     # Build + rewrite de SPA
└── .env.example                    # Modelo das variáveis de ambiente
```

**Fluxo de "registrar estudo":**

```
Tela materia/[id].js ──► services/conteudos.criarConteudo()
                          ──► INSERT em conteudos (Supabase)
                                ──► RLS confere auth.uid() = user_id
                                ──► TRIGGER gerar_revisoes() cria +1, +7, +30   (RN05)
                          ◄── conteúdo + suas 3 revisões
```

## 🗃 Modelo de dados (DER)

```mermaid
erDiagram
    AUTH_USERS ||--o{ MATERIAS : "possui (RN02)"
    MATERIAS ||--o{ CONTEUDOS : "contém (RN03, CASCADE)"
    CONTEUDOS ||--|{ REVISOES : "gera 3 (RN05, CASCADE)"
    CONTEUDOS ||--o{ SESSOES_ESTUDO : "registra (CASCADE)"

    AUTH_USERS {
        uuid id PK
        text email "único (RN01)"
        text encrypted_password "hash bcrypt (RNF04)"
        jsonb raw_user_meta_data "nome, consentimento_lgpd_em"
    }
    MATERIAS {
        uuid id PK
        uuid user_id FK "default auth.uid()"
        text nome "1 a 60 caracteres"
        text cor_hex "#RRGGBB"
        timestamptz created_at
        timestamptz updated_at
    }
    CONTEUDOS {
        uuid id PK
        uuid user_id FK
        uuid materia_id FK "NOT NULL - FK composta"
        text titulo "1 a 120 caracteres"
        enum dificuldade "facil | medio | dificil (RN04)"
        date data_estudo "NOT NULL, não futura (RN04)"
        timestamptz created_at
        timestamptz updated_at
    }
    REVISOES {
        uuid id PK
        uuid user_id FK
        uuid conteudo_id FK "FK composta"
        smallint numero "1, 2 ou 3"
        smallint intervalo_dias "1, 7 ou 30"
        date data_prevista "data_estudo + intervalo"
        timestamptz concluida_em "NULL = pendente (RN06)"
    }
    SESSOES_ESTUDO {
        uuid id PK
        uuid user_id FK
        uuid conteudo_id FK "FK composta"
        int minutos_focados "1 a 180 (RN07)"
        timestamptz iniciada_em
        timestamptz concluida_em
    }
```

**Destaques do modelo**

- **Motor de revisão no banco:** o trigger `gerar_revisoes` cria as 3 revisões no mesmo comando que salva o conteúdo. A agenda nunca fica pela metade.
- **Correção de data:** se o aluno editar a `data_estudo`, o trigger `reagendar_revisoes` recalcula só as revisões **pendentes**. As concluídas permanecem no histórico.
- **Datas protegidas:** o app só pode alterar a coluna `concluida_em` de `revisoes` (permissão por coluna). Nenhum cliente consegue inventar ou apagar datas da agenda.
- `user_id` em todas as tabelas, com `default auth.uid()` e RLS direta, sem subconsultas.
- **FKs compostas** `(materia_id, user_id)` e `(conteudo_id, user_id)` impedem vincular dados à matéria de **outro** usuário, mesmo conhecendo o UUID.
- **Índices parciais** para o painel (`WHERE concluida_em IS NULL`) e o histórico (`IS NOT NULL`) mantêm as consultas rápidas (RNF05).

## ✅ Rastreabilidade: requisitos × código

### Requisitos funcionais

| ID | Requisito | Onde está implementado |
|---|---|---|
| RF01 | Autenticação (cadastro, login, logout) | `(auth)/login.js`, `(auth)/cadastro.js`, `(tabs)/conta.js`, `contexts/AuthContext.js` |
| RF02 | Gestão de matérias (CRUD) | `(tabs)/materias.js`, `services/materias.js` |
| RF03 | Gestão de conteúdos (registrar, editar, excluir) | `materia/[id].js`, `services/conteudos.js` |
| RF04 | Classificação de dificuldade | `SeletorDificuldade` (`components/ui.js`), coluna `dificuldade` |
| RF05 | Agendamento automático 1/7/30 | Trigger `gerar_revisoes` (`schema.sql`) + `lib/revisao.gerarAgenda` (prévia e testes) |
| RF06 | Painel com atrasadas, do dia e futuras | `(tabs)/index.js`, `lib/revisao.separarPainel`, `services/revisoes.listarRevisoesPendentes` |
| RF07 | Concluir revisão registrando a data | `services/revisoes.concluirRevisao` (`concluida_em`) + Desfazer |
| RF08 | Pomodoro configurável (foco/descanso) | `(tabs)/pomodoro.js`, `contexts/PomodoroContext.js` (predefinições + personalizado) |
| RF09 | Registro e soma do tempo líquido | `PomodoroContext.finalizarPeriodo` → `services/sessoes.js`; soma em `lib/metricas.js` |
| RF10 | Histórico e progresso | `(tabs)/progresso.js` (abas Resumo e Histórico), `lib/metricas.js` |

### Requisitos não funcionais

| ID | Requisito | Como foi atendido |
|---|---|---|
| RNF01 | Usabilidade (poucos cliques) | Concluir revisão = 1 toque; atalhos "Hoje/Ontem" na data; "Focar" leva ao Pomodoro já com o conteúdo |
| RNF02 | Responsividade | Largura máxima centralizada no desktop, modal adaptável (bottom sheet no celular), grade de indicadores flexível |
| RNF03 | Privacidade / LGPD | RLS em todas as tabelas, consentimento no cadastro, `privacidade.js`, exportação JSON e `excluir_minha_conta()` |
| RNF04 | Senhas criptografadas | Supabase Auth armazena só o hash **bcrypt** (`auth.users.encrypted_password`); o app nunca toca na senha |
| RNF05 | Resposta < 2 s | Índices por usuário/data, consultas com `select` enxuto e atualização otimista da tela |
| RNF06 | Persistência em nuvem | PostgreSQL (Supabase via integração Vercel); sessão persistida (AsyncStorage/localStorage) |
| RNF07 | Feedback visual | `Carregando`, `EstadoErro` com "Tentar novamente", `EstadoVazio`, toasts de sucesso/erro, confirmações antes de excluir |

### Regras de negócio

| ID | Regra | Onde é garantida |
|---|---|---|
| RN01 | E-mail único | Supabase Auth; mensagem amigável em `lib/erros.js` |
| RN02 | Matéria pertence a um único usuário | `user_id NOT NULL default auth.uid()` + RLS |
| RN03 | Conteúdo vinculado a matéria existente | `materia_id NOT NULL` + FK composta |
| RN04 | Data de estudo e dificuldade obrigatórias | `NOT NULL` + trigger que recusa data futura + validação no formulário |
| RN05 | +1, +7, +30 dias corridos da data do estudo | Trigger `gerar_revisoes` — testado no SQL e no Jest (366 dias seguidos) |
| RN06 | Concluídas saem das pendências e vão ao histórico | `concluida_em` preenchida → some do painel → aparece em Desempenho › Histórico |
| RN07 | Pausas não contam como estudo | Só focos concluídos chamam `registrarSessaoFocada`; `CHECK minutos_focados >= 1` |
| RN08 | Alertar antes de excluir matéria | Diálogo de confirmação + `ON DELETE CASCADE` |

## ⚠️ Matriz de riscos: como o app mitiga

| Risco | Mitigação implementada |
|---|---|
| Acúmulo de revisões após faltar alguns dias | Painel separa **Atrasadas** de **Para hoje**, ordena as mais antigas e as difíceis primeiro e mostra a contagem de cada grupo |
| Cronômetro aberto sem o aluno estudar | Alerta sonoro (vibração no celular) ao fim de cada ciclo, e o próximo ciclo **só começa com ação manual** |
| Atraso no cronograma | Requisitos de prioridade Alta entregues primeiro; gráficos simples feitos com componentes nativos, sem biblioteca extra |

## 💻 Como rodar localmente

**Pré-requisitos:** Node.js 20+ e uma conta gratuita no [Supabase](https://supabase.com).

> Se vocês forem criar o Supabase pela Vercel, sigam o [Caminho A do deploy](#caminho-a-supabase-pela-integração-da-vercel-recomendado) e usem `vercel env pull .env` para ter as chaves localmente.

### 1. Banco de dados

1. Crie um projeto no Supabase.
2. Abra **SQL Editor → New query**, cole o conteúdo de [`supabase/schema.sql`](supabase/schema.sql) e clique em **Run**.
3. Rode também [`supabase/testes_rls.sql`](supabase/testes_rls.sql). Todas as mensagens devem começar com `OK —`. O script não deixa nenhum dado gravado.
4. Para testes em sala, você pode desligar a opção **Confirm email** nas configurações do provedor **Email**, dentro de **Authentication**. Assim o cadastro já entra direto.

### 2. App

```bash
git clone https://github.com/SEU-GRUPO/revisaotech.git
cd revisaotech
npm install
cp .env.example .env      # preencha com Project URL e anon key (ou: vercel env pull .env)
npm run web               # abre no navegador
npm start                 # QR Code para abrir no celular com o Expo Go
```

## 🚀 Deploy na Vercel

Há dois caminhos. O **A** é o recomendado: o Supabase é criado pela própria Vercel e as chaves são configuradas sozinhas.

### Caminho A: Supabase pela integração da Vercel (recomendado)

1. **GitHub:** crie um repositório e envie o projeto.
   ```bash
   git init && git add . && git commit -m "RevisãoTech v1.0"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/revisaotech.git
   git push -u origin main
   ```
2. **Vercel:** em [vercel.com/new](https://vercel.com/new), importe o repositório e clique em **Deploy**.
   O build já vem configurado pelo `vercel.json`. O primeiro deploy abre a tela "Configuração do Supabase ausente", e isso é esperado nesta etapa.
3. **Supabase:** no projeto da Vercel, abra a aba **Storage** (ou o **Marketplace**), escolha **Supabase**, crie o banco e **conecte-o ao projeto** nos ambientes Production, Preview e Development.
   A integração cria variáveis como `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. **Não é preciso renomear nada:** o `scripts/supabase-env.js` copia os valores **públicos** para os nomes `EXPO_PUBLIC_*` que o app lê. A chave secreta nunca é usada.
4. **Banco:** abra o Supabase (pelo botão *Open in Supabase* na Vercel) → **SQL Editor** → rode o [`supabase/schema.sql`](supabase/schema.sql) e depois o [`supabase/testes_rls.sql`](supabase/testes_rls.sql). Todas as mensagens devem começar com `OK —`.
5. **Autenticação:** no Supabase, em **Authentication → URL Configuration**:
   - **Site URL:** `https://seu-app.vercel.app`
   - **Redirect URLs:** `https://seu-app.vercel.app/**`
   (Opcional, para a apresentação: desligue **Confirm email** no provedor Email.)
6. **Redeploy:** na Vercel, **Deployments → ⋯ → Redeploy**. No log do build deve aparecer `✅ Supabase configurado: https://....supabase.co`.
7. **Rodar localmente com as mesmas chaves:**
   ```bash
   npm i -g vercel && vercel link
   vercel env pull .env          # baixa as variáveis da integração
   npm install && npm run web
   ```
   Os comandos `npm run web` / `npm start` fazem a mesma adaptação de nomes no seu computador. O arquivo `.env` está no `.gitignore` e nunca vai para o GitHub.

### Caminho B: Supabase criado em supabase.com

1. Crie o projeto em [supabase.com](https://supabase.com), rode os dois arquivos SQL e copie a **Project URL** e a chave **anon/publishable** (Project Settings → API).
2. Na Vercel, em **Settings → Environment Variables**, cadastre `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_ANON_KEY` (Production, Preview e Development).
3. Siga os passos 5 e 6 do caminho A.

### Diagnóstico rápido

| Sintoma | Causa provável |
|---|---|
| Tela "Configuração do Supabase ausente" | A integração não está conectada ao projeto (ou as variáveis não foram cadastradas), ou faltou o **Redeploy**. Confira no log do build se aparece `✅` ou `⚠️`. |
| Login funciona local, mas não na Vercel | O domínio da Vercel não está em *URL Configuration* no Supabase. |
| Erro ao salvar ou listas vazias | O `schema.sql` não foi executado no banco criado pela integração. |
| 404 ao recarregar `/materias` | O `vercel.json` está ausente da raiz. |

> 🔒 **Segurança:** a integração também cria `SUPABASE_SECRET_KEY`, `SUPABASE_JWT_SECRET` e `POSTGRES_*`. Elas ficam **apenas no servidor de build**. O Expo só coloca no site variáveis com prefixo `EXPO_PUBLIC_`, e o script de build copia somente a URL e a chave pública. **Nunca** crie uma variável `EXPO_PUBLIC_` com valor secreto.

## 🧪 Testes

| Tipo | Comando / arquivo | O que verifica |
|---|---|---|
| Unitários (21 testes) | `npm test` | RN05 (inclusive 366 dias seguidos sem erro de fuso), RN04, painel RF06, ordenação por prioridade, métricas, histórico, sequência de dias, datas DD/MM/AAAA, mensagens de erro |
| Banco (15 verificações) | `supabase/testes_rls.sql` | RN02–RN08, reagendamento, datas protegidas, isolamento entre usuários nas 4 tabelas, FK composta, exclusão de conta (LGPD), bloqueio de visitante |
| Integração contínua | `.github/workflows/ci.yml` | Testes + build web a cada push |
| Homologação manual | [`docs/CHECKLIST_TESTES.md`](docs/CHECKLIST_TESTES.md) | Roteiro passo a passo no link publicado, com os indicadores de sucesso do MVP |

## 🧠 Decisões técnicas

- **Uma tabela `revisoes` (uma linha por revisão).** Atende ao RF07 ("registrando a data de realização") e à RN06 (histórico): cada revisão tem sua própria data prevista e de conclusão. Isso não seria possível com um único campo "próxima revisão" no conteúdo.
- **Agenda gerada por trigger.** Garante a meta de 100% de precisão no agendamento mesmo que a internet caia logo depois de salvar. O app tem a mesma conta em `lib/revisao.js` só para a prévia e para os testes.
- **Datas como `date` no fuso local.** `toISOString()` converte para UTC e, depois das 21h no Brasil, marcaria o dia seguinte. Toda a lógica usa `AAAA-MM-DD` local.
- **Cronômetro por horário-alvo.** Calcula `fim − agora`, então não atrasa quando o sistema desacelera o app em segundo plano.
- **Modo "Demo" (1 min)** no Pomodoro para demonstrar ao vivo o registro automático da sessão.
- **Exclusão de conta via função `SECURITY DEFINER`.** O app nunca usa a chave `service_role`. A função só apaga a conta de quem está logado (`auth.uid()`), e o `CASCADE` remove todos os dados.

## 🚫 Fora do escopo do MVP

Integração com Google Agenda/Outlook · Flashcards/quizzes com IA · Compartilhamento de cronogramas · Modo offline com sincronização · Gamificação avançada · Publicação nas lojas de aplicativos.

---

<sub>Projeto Final: Curso Técnico em Desenvolvimento de Sistemas.</sub>
