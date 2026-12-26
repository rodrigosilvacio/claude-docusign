# POC em português

Versão do [SignuDoc](https://github.com/nyllon-software/SignuDoc) v0.10.0 (MIT, commit `68cf8ab`) com a jornada de assinatura em português do Brasil.

## O que mudou em relação ao original

- **Jornada em português:** configuração inicial, login, painel, envio, assinatura, e-mails, certificado e página Verificar.
- **Formatos brasileiros:** datas, prazos no horário de Brasília e números como `1.250,50`. Os horários do certificado continuam em UTC.
- **Banco isolado:** as migrações e consultas não fixam mais o esquema `public`. Com um usuário e um esquema próprios, o app divide o banco com outros sem tocar nas tabelas deles.
- **Tabelas protegidas:** a migração `20261226120000_supabase_row_level_security.sql` ativa RLS e retira o acesso de `anon` e `authenticated`, só nas tabelas do SignuDoc. Uma tabela criada em migração futura precisa fazer o mesmo.
- **Atualização automática desligada:** `update-signudoc.yml` só roda manualmente, porque atualizações do original conflitam com a tradução.

## O que continua em inglês

Configurações, modelos, envio em lote, API, exportação CSV da auditoria e páginas institucionais. Os testes de ponta a ponta em `e2e/` ainda procuram os textos em inglês e falham até serem adaptados.

## Antes de usar com documentos reais

- Os textos de consentimento, privacidade e usos permitidos são rascunhos e precisam de revisão jurídica.
- A assinatura é eletrônica, sem certificado ICP-Brasil.
- O plano Hobby da Vercel é só para uso não comercial.

## Publicar na Vercel

1. **Projeto:** importe este repositório na Vercel. O primeiro deploy pode ser refeito depois que os serviços abaixo estiverem conectados.
2. **Banco:** use o esquema `signudoc` em um projeto Supabase, que pode ser compartilhado. Veja [Banco compartilhado](#banco-compartilhado). Não use a integração Supabase da Vercel nesse caso: ela conecta como `postgres`, no esquema `public`.
3. **Arquivos:** em Storage, crie um Blob com acesso **privado**.
4. **E-mail:** conecte o Resend (`RESEND_API_KEY`). Sem domínio verificado, o Resend só entrega para o e-mail da própria conta.
5. **Segredos:** crie `BETTER_AUTH_SECRET`, `CRON_SECRET` e `SETUP_TOKEN`, cada um com um valor diferente de `openssl rand -hex 32`. Nunca os grave no repositório.
6. **Deploy:** publique de novo. As migrações rodam no build.
7. **Configuração:** abra `/setup`, informe o `SETUP_TOKEN` e crie o administrador.

## Banco compartilhado

O usuário `signudoc` só enxerga o esquema `signudoc`. Para criar os dois em outro projeto:

```sql
create role signudoc nologin noinherit;
grant signudoc to postgres with set true;
create schema signudoc authorization signudoc;
alter role signudoc set search_path = signudoc;
```

1. No SQL Editor do Supabase, libere o login com uma senha gerada por `openssl rand -hex 24`: `alter role signudoc with login password 'SENHA';`
2. Em **Connect**, copie o endereço do pooler. Troque o usuário por `signudoc.REF_DO_PROJETO` e a senha pela nova, e termine com `?sslmode=require`.
3. Na Vercel, crie `DATABASE_URL` com o Transaction pooler (porta 6543) e `DATABASE_URL_UNPOOLED` com o Session pooler (porta 5432).

Em um projeto compartilhado, **não desligue a Data API**: outros apps podem depender dela. Também não adicione `signudoc` aos esquemas expostos.

Detalhes de cada variável: [self-hosting.md](self-hosting.md).
