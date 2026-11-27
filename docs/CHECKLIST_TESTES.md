# ✅ Checklist de Homologação — RevisãoTech (Documento de Visão v1.0)

Rode este roteiro **no link da Vercel** antes da apresentação. Marque cada item e anote quem testou.

**URL testada:** `https://______________.vercel.app` · **Data:** ___/___/______ · **Responsável:** ____________

## 0. Deploy

- [ ] Integração Supabase conectada ao projeto na Vercel (Production, Preview e Development).
- [ ] `schema.sql` executado no banco criado pela integração.
- [ ] O log do último build mostra `✅ Supabase configurado`.
- [ ] Domínio da Vercel cadastrado em Authentication → URL Configuration.

## 1. Autenticação (RF01, RN01)

- [ ] Cadastro sem marcar o aceite da Política de Privacidade é bloqueado com mensagem.
- [ ] O link "Política de Privacidade" abre a página e o botão voltar retorna ao cadastro.
- [ ] E-mail inválido, senha com menos de 6 caracteres e senhas diferentes mostram erros nos campos.
- [ ] Cadastro com e-mail **já usado** mostra "Este e-mail já possui uma conta" (RN01).
- [ ] Login com senha errada mostra "E-mail ou senha incorretos."
- [ ] Recarregar a página (F5) mantém o usuário logado (RNF06).
- [ ] **Sair da conta** volta para o login; acessar `/materias` sem login redireciona para `/login`.

## 2. Matérias (RF02, RN02, RN08)

- [ ] Sem matérias aparece o estado vazio com botão de cadastro.
- [ ] Criar, editar (nome e cor) e excluir matéria funcionam.
- [ ] Nome vazio ou repetido é bloqueado.
- [ ] Excluir matéria com conteúdos **alerta** que conteúdos, revisões e tempo de foco também serão apagados (RN08).
- [ ] Depois da exclusão, as revisões dela somem do painel.

## 3. Conteúdos e agendamento (RF03, RF04, RF05, RN03, RN04, RN05)

- [ ] Registrar conteúdo com data **Hoje** mostra a prévia com as 3 datas: +1, +7, +30.
- [ ] Registrar com data **Ontem** agenda a 1ª revisão para **hoje**.
- [ ] Digitar uma data futura (ex.: 01/01/2030) é recusado.
- [ ] Digitar uma data inexistente (ex.: 31/02/2026) é recusada.
- [ ] Conferir no **Table Editor › revisoes**: 3 linhas com `data_prevista` = data de estudo + 1, + 7 e + 30.
- [ ] Editar a data de estudo reagenda só as revisões ainda pendentes.
- [ ] Editar título e dificuldade funciona; excluir conteúdo pede confirmação.
- [ ] Recarregar a página dentro de `/materia/...` **não** dá 404.

## 4. Painel de revisões (RF06, RF07, RN06)

> Dica: registre um conteúdo com data de 8 dias atrás para ter revisões atrasadas.

- [ ] O painel mostra as seções **Atrasadas**, **Para hoje** e **Próximos 7 dias**, cada uma com seu contador.
- [ ] No mesmo dia, conteúdos **Difíceis** aparecem antes dos fáceis.
- [ ] **Concluir** tira a revisão do painel (RN06) e mostra o aviso com **Desfazer**.
- [ ] **Desfazer** devolve a revisão para o painel.
- [ ] Na tela da matéria, a revisão concluída aparece em verde com ✓.
- [ ] Em Desempenho › **Histórico**, a revisão aparece com data e hora.
- [ ] Ao zerar as pendências aparece a mensagem de missão cumprida.

## 5. Pomodoro (RF08, RF09, RN07)

- [ ] Iniciar, Pausar, Continuar e Resetar funcionam.
- [ ] Os modos **Foco**, **Pausa curta** e **Pausa longa** podem ser escolhidos.
- [ ] **Personalizar** (ícone no topo): alterar os minutos e aplicar muda o cronômetro.
- [ ] **Testar som** toca o alerta; desligar o alerta sonoro funciona.
- [ ] Trocar de aba durante o foco **não** para o cronômetro.
- [ ] Modo **Demo** + conteúdo vinculado: ao chegar a 00:00 toca o alerta, aparece "Foco concluído! 1 min registrados" e o modo vira **Pausa curta**, parado (exige ação manual).
- [ ] A sessão aparece em `sessoes_estudo`.
- [ ] Terminar uma **pausa** ou resetar no meio do foco **não** grava nada (RN07).
- [ ] Após 4 focos, a pausa sugerida é a **longa**.

## 6. Desempenho e histórico (RF10)

- [ ] Os indicadores de "para hoje" e "atrasadas" batem com o painel.
- [ ] O tempo líquido da semana e o total somam só os focos.
- [ ] O gráfico destaca o dia atual.
- [ ] "Conteúdos por dificuldade" e o alerta de matérias críticas aparecem.
- [ ] O histórico mostra revisões e focos do mais recente para o mais antigo.

## 7. Privacidade e segurança (RNF03, RNF04)

- [ ] `supabase/testes_rls.sql` executado: todas as mensagens começam com `OK —`.
- [ ] Dois usuários (janela normal + janela anônima): um não vê os dados do outro.
- [ ] **Exportar meus dados** baixa um `.json` com matérias, conteúdos, revisões e sessões.
- [ ] **Excluir minha conta** apaga a conta e volta ao login; o login antigo não funciona mais.
- [ ] Em **Authentication › Users** do Supabase, a senha não aparece (só o hash).
- [ ] O arquivo `.env` **não** está no GitHub e a chave `service_role` não aparece no código.

## 8. Interface (RNF01, RNF02, RNF05, RNF07)

- [ ] Celular, tablet e desktop: nenhuma tela corta conteúdo.
- [ ] Com a internet desligada aparece "Sem conexão…" e o botão "Tentar novamente".
- [ ] As operações de cadastro e consulta respondem em menos de 2 segundos.

## 9. Indicadores de sucesso do MVP (Documento de Visão, Tabela 4)

| Indicador | Meta | Resultado |
|---|---|---|
| Taxa de conclusão de fluxo | Cadastrar + criar matéria + registrar 1º estudo em **< 2 min** | ⏱ ______ |
| Precisão do agendamento | 100% das revisões em +1, +7, +30 | `npm test` + `testes_rls.sql` ☐ |
| Estabilidade | Zero perda de sessões ou revisões concluídas | Conferido no Table Editor ☐ |
