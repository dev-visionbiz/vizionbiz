-- ============================================================
-- VisionBiz — Avisos e colunas faltando em processos
-- Migration: 20261204000001_avisos.sql
-- ============================================================

-- Coluna de nota de revisão nos processos (adicionada ao tipo mas faltava no schema)
ALTER TABLE processos_abertura  ADD COLUMN IF NOT EXISTS formulario_revisao_nota text;
ALTER TABLE processos_alteracao ADD COLUMN IF NOT EXISTS formulario_revisao_nota text;

-- ------------------------------------------------------------
-- avisos
-- Notificações internas do escritório (ex: cliente preencheu formulário)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS avisos (
  id              text PRIMARY KEY,
  tenant_id       text NOT NULL,
  client_id       text NOT NULL,
  referencia_tipo text CHECK (referencia_tipo IN ('processo_abertura','processo_alteracao')),
  referencia_id   text NOT NULL,
  tipo            text CHECK (tipo IN ('formulario_preenchido','formulario_alterado')),
  titulo          text NOT NULL,
  descricao       text,
  criado_em       text NOT NULL,
  lido_em         text
);

CREATE INDEX IF NOT EXISTS avisos_tenant     ON avisos (tenant_id);
CREATE INDEX IF NOT EXISTS avisos_referencia ON avisos (tenant_id, referencia_id);
CREATE INDEX IF NOT EXISTS avisos_nao_lidos  ON avisos (tenant_id) WHERE lido_em IS NULL;

ALTER TABLE avisos ENABLE ROW LEVEL SECURITY;
CREATE POLICY avisos_dev_select ON avisos FOR SELECT USING (true);
CREATE POLICY avisos_dev_insert ON avisos FOR INSERT WITH CHECK (true);
CREATE POLICY avisos_dev_update ON avisos FOR UPDATE USING (true);
CREATE POLICY avisos_dev_delete ON avisos FOR DELETE USING (true);
