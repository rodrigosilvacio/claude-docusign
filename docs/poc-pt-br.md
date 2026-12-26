# POC em português

Versão do [SignuDoc](https://github.com/nyllon-software/SignuDoc) v0.10.0 (MIT, commit `68cf8ab`) com a jornada de assinatura em português do Brasil.

## O que mudou em relação ao original

- **Jornada em português:** configuração inicial, login, painel, envio, assinatura, e-mails, certificado e página Verificar.
- **Formatos brasileiros:** datas, prazos no horário de Brasília e números como `1.250,50`. Os horários do certificado continuam em UTC.
- **Banco protegido no Supabase:** a migração `20261226120000_supabase_row_level_security.sql` ativa RLS em todas as tabelas e retira o acesso dos papéis `anon` e `authenticated`. Uma tabela criada em migração futura precisa ativar RLS também.
- **Atualização automática desligada:** `update-signudoc.yml` só roda manualmente, porque atualizações do original conflitam com a tradução.

## O que continua em inglês

Configurações, modelos, envio em lote, API, exportação CSV da auditoria e páginas institucionais. Os testes de ponta a ponta em `e2e/` ainda procuram os textos em inglês e falham até serem adaptados.

## Antes de usar com documentos reais

- Os textos de consentimento, privacidade e usos permitidos são rascunhos e precisam de revisão jurídica.
- A assinatura é eletrônica, sem certificado ICP-Brasil.
- O plano Hobby da Vercel é só para uso não comercial.

## Publicar na Vercel

1. **Projeto:** importe este repositório na Vercel. O primeiro deploy pode ser refeito depois que os serviços abaixo estiverem conectados.
2. **Banco:** em Storage, conecte um projeto Supabase **novo**, na região de São Paulo. A integração cria `POSTGRES_URL` e `POSTGRES_URL_NON_POOLING`, que o app já reconhece. No Supabase, desligue a Data API: o app não a usa.
3. **Arquivos:** em Storage, crie um Blob com acesso **privado**.
4. **E-mail:** conecte o Resend (`RESEND_API_KEY`). Sem domínio verificado, o Resend só entrega para o e-mail da própria conta.
5. **Segredos:** crie `BETTER_AUTH_SECRET`, `CRON_SECRET` e `SETUP_TOKEN`, cada um com um valor diferente de `openssl rand -hex 32`. Nunca os grave no repositório.
6. **Deploy:** publique de novo. As migrações rodam no build.
7. **Configuração:** abra `/setup`, informe o `SETUP_TOKEN` e crie o administrador.

Detalhes de cada variável: [self-hosting.md](self-hosting.md).
