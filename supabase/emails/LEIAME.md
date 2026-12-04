# E-mails do Supabase Auth

Os e-mails de autenticação saem pelo **Brevo** (SMTP próprio), não pelo SMTP padrão do Supabase,
que só entrega para membros da equipe do projeto.

## Configuração (Supabase › Authentication › Emails › SMTP Settings)

| Campo          | Valor                              |
| -------------- | ---------------------------------- |
| Sender email   | yago.m.andrade@aluno.senai.br      |
| Sender name    | RevisãoTech                        |
| Host           | smtp-relay.brevo.com               |
| Port           | 587                                |
| Username       | login SMTP da conta Brevo          |
| Password       | chave SMTP gerada no Brevo (nunca versionar) |

O limite de envio do Supabase passa a ser 30 e-mails por hora (ajustável em Authentication › Rate Limits).
O plano grátis do Brevo envia até 300 e-mails por dia.

## Modelos

- `redefinir-senha.html` → modelo **Reset password**.
  Assunto: `Crie uma nova senha no RevisãoTech`.

Para trocar a chave SMTP: gere uma nova no Brevo (SMTP & API › Generate SMTP key),
cole no campo Password do Supabase e apague a chave antiga no Brevo.
