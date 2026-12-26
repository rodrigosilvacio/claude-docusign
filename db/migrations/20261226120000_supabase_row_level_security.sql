-- Fecha as tabelas para a Data API do Supabase.
--
-- O Supabase publica o esquema public em uma API REST acessível com a chave
-- pública do projeto. O SignuDoc nunca usa essa API: ele se conecta direto
-- ao Postgres, como dono das tabelas. Sem esta migração, quem tivesse a chave
-- pública poderia ler envelopes, e-mails e sessões.
--
-- 1. Row Level Security em todas as tabelas, sem nenhuma política: só o dono
--    lê e escreve. O aplicativo é o dono, então nada muda para ele.
-- 2. Onde existem os papéis da API (anon e authenticated), eles perdem os
--    privilégios atuais e os que receberiam em tabelas futuras.
--
-- Uma migração futura que crie tabelas também deve habilitar RLS nelas.

DO $$
DECLARE
  item record;
  api_role text;
BEGIN
  FOR item IN
    SELECT format('%I.%I', schemaname, tablename) AS name
    FROM pg_tables
    WHERE schemaname = 'public' AND tableowner = current_user
  LOOP
    EXECUTE 'ALTER TABLE ' || item.name || ' ENABLE ROW LEVEL SECURITY';
  END LOOP;

  FOREACH api_role IN ARRAY ARRAY['anon', 'authenticated']
  LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = api_role) THEN
      EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA public FROM %I', api_role);
      EXECUTE format('REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM %I', api_role);
      EXECUTE format('REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA public FROM %I', api_role);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM %I', api_role);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM %I', api_role);
    END IF;
  END LOOP;
END
$$;
