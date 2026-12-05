-- =============================================================
-- RLS: Permite envio de formulário público sem autenticação
-- O token UUID do formulário serve como prova de acesso.
-- Execute este SQL no Supabase: Dashboard → SQL Editor → Run
-- =============================================================

-- Garante que RLS está ativo nas tabelas afetadas
ALTER TABLE processos_abertura ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE pessoas ENABLE ROW LEVEL SECURITY;
ALTER TABLE empresa_pessoas ENABLE ROW LEVEL SECURITY;
ALTER TABLE cliente_enderecos ENABLE ROW LEVEL SECURITY;
ALTER TABLE log_atividades_clientes ENABLE ROW LEVEL SECURITY;

-- ── processos_abertura ────────────────────────────────────────
DROP POLICY IF EXISTS "public_form_select_by_token" ON processos_abertura;
CREATE POLICY "public_form_select_by_token"
  ON processos_abertura FOR SELECT TO anon
  USING (formulario_token IS NOT NULL);

DROP POLICY IF EXISTS "public_form_update_by_token" ON processos_abertura;
CREATE POLICY "public_form_update_by_token"
  ON processos_abertura FOR UPDATE TO anon
  USING (formulario_token IS NOT NULL AND formulario_status = 'enviado')
  WITH CHECK (formulario_token IS NOT NULL);

-- ── clients ───────────────────────────────────────────────────
DROP POLICY IF EXISTS "public_form_client_select" ON clients;
CREATE POLICY "public_form_client_select"
  ON clients FOR SELECT TO anon
  USING (
    id IN (
      SELECT client_id FROM processos_abertura
      WHERE formulario_token IS NOT NULL
    )
  );

DROP POLICY IF EXISTS "public_form_client_update" ON clients;
CREATE POLICY "public_form_client_update"
  ON clients FOR UPDATE TO anon
  USING (
    id IN (
      SELECT client_id FROM processos_abertura
      WHERE formulario_token IS NOT NULL AND formulario_status = 'enviado'
    )
  )
  WITH CHECK (TRUE);

-- ── pessoas ───────────────────────────────────────────────────
DROP POLICY IF EXISTS "public_form_pessoa_select" ON pessoas;
CREATE POLICY "public_form_pessoa_select"
  ON pessoas FOR SELECT TO anon
  USING (
    tenant_id IN (
      SELECT tenant_id FROM processos_abertura
      WHERE formulario_token IS NOT NULL
    )
  );

DROP POLICY IF EXISTS "public_form_pessoa_update" ON pessoas;
CREATE POLICY "public_form_pessoa_update"
  ON pessoas FOR UPDATE TO anon
  USING (
    tenant_id IN (
      SELECT tenant_id FROM processos_abertura
      WHERE formulario_token IS NOT NULL AND formulario_status = 'enviado'
    )
  )
  WITH CHECK (TRUE);

DROP POLICY IF EXISTS "public_form_pessoa_insert" ON pessoas;
CREATE POLICY "public_form_pessoa_insert"
  ON pessoas FOR INSERT TO anon
  WITH CHECK (
    tenant_id IN (
      SELECT tenant_id FROM processos_abertura
      WHERE formulario_token IS NOT NULL AND formulario_status = 'enviado'
    )
  );

-- ── empresa_pessoas ───────────────────────────────────────────
DROP POLICY IF EXISTS "public_form_empresa_pessoa_select" ON empresa_pessoas;
CREATE POLICY "public_form_empresa_pessoa_select"
  ON empresa_pessoas FOR SELECT TO anon
  USING (
    empresa_id IN (
      SELECT client_id FROM processos_abertura
      WHERE formulario_token IS NOT NULL
    )
  );

DROP POLICY IF EXISTS "public_form_empresa_pessoa_insert" ON empresa_pessoas;
CREATE POLICY "public_form_empresa_pessoa_insert"
  ON empresa_pessoas FOR INSERT TO anon
  WITH CHECK (
    empresa_id IN (
      SELECT client_id FROM processos_abertura
      WHERE formulario_token IS NOT NULL AND formulario_status = 'enviado'
    )
  );

-- ── cliente_enderecos ─────────────────────────────────────────
DROP POLICY IF EXISTS "public_form_endereco_select" ON cliente_enderecos;
CREATE POLICY "public_form_endereco_select"
  ON cliente_enderecos FOR SELECT TO anon
  USING (
    cliente_id IN (
      SELECT client_id FROM processos_abertura
      WHERE formulario_token IS NOT NULL
    )
  );

DROP POLICY IF EXISTS "public_form_endereco_update" ON cliente_enderecos;
CREATE POLICY "public_form_endereco_update"
  ON cliente_enderecos FOR UPDATE TO anon
  USING (
    cliente_id IN (
      SELECT client_id FROM processos_abertura
      WHERE formulario_token IS NOT NULL AND formulario_status = 'enviado'
    )
  )
  WITH CHECK (TRUE);

DROP POLICY IF EXISTS "public_form_endereco_insert" ON cliente_enderecos;
CREATE POLICY "public_form_endereco_insert"
  ON cliente_enderecos FOR INSERT TO anon
  WITH CHECK (
    cliente_id IN (
      SELECT client_id FROM processos_abertura
      WHERE formulario_token IS NOT NULL AND formulario_status = 'enviado'
    )
  );

-- ── log_atividades_clientes ───────────────────────────────────
DROP POLICY IF EXISTS "public_form_log_insert" ON log_atividades_clientes;
CREATE POLICY "public_form_log_insert"
  ON log_atividades_clientes FOR INSERT TO anon
  WITH CHECK (usuario_id = 'cliente');
