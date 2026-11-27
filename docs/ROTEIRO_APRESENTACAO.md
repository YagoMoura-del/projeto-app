# 🎤 Roteiro da Apresentação — RevisãoTech

**Duração sugerida:** 10 a 12 minutos + perguntas.
O critério "Domínio do código por todos os membros" exige que **todos falem e saibam explicar alguma parte do código**. Dividam as partes abaixo.

---

## Parte 1 — Pitch (2 min) · Integrante A

1. **Gancho:** "Quem aqui já estudou para uma prova e, um mês depois, não lembrava de quase nada?"
2. **A dor:** pela Curva do Esquecimento de Ebbinghaus, sem revisão a maior parte do conteúdo some em dias. O aluno ainda fragmenta tudo em caderno, planilha, alarme e cronômetro separados.
3. **Público:** estudantes técnicos, vestibulandos/ENEM, concurseiros e candidatos a certificações.
4. **A solução em uma frase:** "O RevisãoTech diz exatamente **o que revisar hoje** e mede **quanto você realmente estudou**."
5. **Diferencial:** revisão espaçada + Pomodoro + desempenho em um único lugar, no celular e no navegador.

## Parte 2 — Demonstração ao vivo (5 min) · Integrantes B e C

> **Prepare antes:** uma conta com 3 matérias. Registre conteúdos com datas de estudo de **8 dias atrás** (gera atrasadas) e de **ontem** (gera revisões para hoje). Navegador em 100% de zoom e som ligado.

| # | Ação | O que dizer |
|---|---|---|
| 1 | Login no link da Vercel e F5 | "A sessão fica salva: recarreguei e continuo logado." |
| 2 | Mostrar o **painel** | "Separado em Atrasadas, Para hoje e Próximos 7 dias. No mesmo dia, os difíceis vêm primeiro." |
| 3 | Matéria › **Registrar** › "Ontem" | Mostrar a prévia: "O banco agenda +1, +7 e +30 dias a partir da data do estudo (RN05)." |
| 4 | Tentar 01/01/2030 | "Data no futuro é recusada (RN04)." |
| 5 | Voltar ao painel › **Concluir** › **Desfazer** › Concluir | "Um toque registra a data de realização, a revisão vai para o histórico (RN06), e dá para desfazer." |
| 6 | **Focar** num card | "Já abre o Pomodoro com o conteúdo vinculado." Escolher **Demo** e Iniciar. |
| 7 | Mostrar **Personalizar** | Foco, pausa curta, pausa longa e o botão de testar o alerta sonoro. |
| 8 | Ao chegar a 00:00 | "Tocou o alerta, a sessão foi gravada sozinha e a pausa não começa sem um clique (matriz de riscos). Pausa não conta tempo (RN07)." |
| 9 | **Desempenho** › Resumo › Histórico | Taxa de revisões em dia, tempo líquido, dificuldade, matérias críticas, histórico. |
| 10 | Excluir uma matéria | "O app avisa que conteúdos e revisões também serão apagados (RN08)." |
| 11 | Conta › **Exportar meus dados** | "LGPD: o aluno baixa tudo o que é dele." |

## Parte 3 — Bastidores técnicos (3 min) · Integrante D

1. **Arquitetura:** Expo Router (cada arquivo é uma tela) → `services/` (banco) → `lib/` (regras puras e testadas).
2. **DER:** mostrar no README. Destacar a tabela `revisoes` (uma linha por revisão) e o trigger `gerar_revisoes`.
3. **Segurança:** RLS nas 4 tabelas e FK composta. Rodar `testes_rls.sql` ao vivo: 15 linhas "OK".
4. **Qualidade:** `npm test` → 21 testes, inclusive o que confere 366 dias seguidos de agendamento.
5. **Deploy:** GitHub → Vercel, com o Supabase criado pela integração da Vercel. O `supabase-env.js` adapta as variáveis públicas da integração para o Expo, sem expor a chave secreta. O `vercel.json` faz o rewrite de SPA.

## Parte 4 — Fechamento (30 s) · Integrante A

"Com o RevisãoTech o estudante para de se perguntar *o que estudar hoje*: o app agenda, lembra e mede. Estude uma vez, lembre para sempre. Obrigado!"

---

## ❓ Perguntas prováveis da banca (e respostas)

**Por que uma tabela só para revisões?**
O RF07 pede para registrar a data de realização e a RN06 pede histórico. Com uma linha por revisão, cada uma guarda sua data prevista e sua data de conclusão, e o histórico sai de uma consulta simples.

**Por que gerar as revisões no banco (trigger) e não no app?**
Para garantir 100% de precisão (indicador de sucesso). O conteúdo e suas 3 revisões são criados no mesmo comando: se a internet cair, ou salva tudo ou não salva nada. Além disso, o app não tem permissão para alterar datas da agenda.

**Se o aluno esquecer de revisar, a agenda muda?**
Não. A RN05 manda somar +1, +7 e +30 à **data do primeiro estudo**. A revisão fica em "Atrasadas" até ser feita, e o histórico marca que foi feita com atraso.

**Como o Supabase foi conectado à Vercel?**
Pela integração do Marketplace: a Vercel cria o projeto Supabase e sincroniza as variáveis. Como ela gera nomes no padrão Next.js, o script `scripts/supabase-env.js` copia apenas a URL e a chave pública para `EXPO_PUBLIC_*`. As chaves secretas ficam só no servidor de build.

**A chave do Supabase aparece no site. Isso é inseguro?**
A chave `anon` é pública por natureza. Quem protege os dados é a RLS: toda consulta só retorna linhas com `auth.uid() = user_id`. A `service_role` nunca é usada no app.

**Como as senhas são armazenadas (RNF04)?**
O Supabase Auth guarda apenas o hash bcrypt em `auth.users.encrypted_password`. O app nunca lê nem grava senha no nosso banco.

**O que vocês fizeram pela LGPD?**
Consentimento explícito no cadastro (com data registrada), política de privacidade, isolamento por RLS, exportação dos dados em JSON (portabilidade) e exclusão definitiva da conta, que apaga tudo em cascata.

**Como evitam o erro de fuso horário nas datas?**
As datas são do tipo `date`, calculadas no fuso local. Há um teste que gera a agenda para cada dia de um ano inteiro e confere que os intervalos são sempre exatamente 1, 7 e 30 dias.

**E se o aluno deixar o cronômetro aberto e sair?**
Ao fim de cada ciclo toca um alerta e o próximo só começa com um clique. Um foco interrompido não é gravado.

**O que fariam numa próxima versão?**
O que está fora do escopo no Documento de Visão: Google Agenda/Outlook, flashcards com IA, compartilhamento de cronogramas, modo offline, gamificação e publicação nas lojas.
