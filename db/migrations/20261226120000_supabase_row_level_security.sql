-- Fecha as tabelas do SignuDoc para a Data API do Supabase.
--
-- O Supabase pode publicar um esquema em uma API REST acessível com a chave
-- pública do projeto. O SignuDoc nunca usa essa API: ele se conecta direto
-- ao Postgres, como dono das tabelas.
--
-- 1. Row Level Security em todas as tabelas, sem nenhuma política: só o dono
--    lê e escreve. O aplicativo é o dono, então nada muda para ele.
-- 2. Os papéis da API (anon e authenticated), onde existem, perdem qualquer
--    privilégio nessas mesmas tabelas.
--
-- Só toca nas tabelas do próprio SignuDoc, pelo nome da lista abaixo e no
-- esquema atual. O banco pode ser dividido com outros aplicativos.
-- Uma migração futura que crie tabelas também deve fazer isso para elas.

DO $$
DECLARE
  item record;
  api_role text;
BEGIN
  FOR item IN
    SELECT format('%I.%I', schemaname, tablename) AS name
    FROM pg_tables
    WHERE schemaname = current_schema()
      AND tableowner = current_user
      AND tablename = ANY (ARRAY[
        'account',
        'account_closure_requests',
        'api_idempotency',
        'api_keys',
        'app_settings',
        'audit_events',
        'bulk_send_batch_rows',
        'bulk_send_batches',
        'embed_allowed_origins',
        'envelope_pages',
        'envelopes',
        'fields',
        'pending_file_deletions',
        'provider_signing_sessions',
        'rate_limits',
        'recipient_download_tokens',
        'saved_signatures',
        'scheduled_envelope_deletions',
        'seal_keys',
        'session',
        'signers',
        'signudoc_migrations',
        'system_audit_events',
        'team_members',
        'teams',
        'templates',
        'twoFactor',
        'user',
        'verification',
        'webhook_deliveries',
        'webhook_endpoints'
      ])
  LOOP
    EXECUTE 'ALTER TABLE ' || item.name || ' ENABLE ROW LEVEL SECURITY';

    FOREACH api_role IN ARRAY ARRAY['anon', 'authenticated']
    LOOP
      IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = api_role) THEN
        EXECUTE format('REVOKE ALL ON TABLE %s FROM %I', item.name, api_role);
      END IF;
    END LOOP;
  END LOOP;
END
$$;
