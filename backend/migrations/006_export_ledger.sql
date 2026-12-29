-- Phase 6: export reconciliation ledger.
-- PostgreSQL remains the single source of truth. Each registration, event row
-- and member row that has been reflected in a downloaded Excel workbook is
-- tracked here exactly once (primary-key uniqueness prevents duplicates).
-- A failed generation never deletes or alters registration data; admins can
-- re-run the export to reconcile pending ledger rows.

CREATE TABLE IF NOT EXISTS export_ledger (
  registration_id UUID NOT NULL,
  entity_type     TEXT NOT NULL CHECK (entity_type IN ('registration', 'event', 'member')),
  entity_id       TEXT NOT NULL,
  exported_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (registration_id, entity_type, entity_id)
);

CREATE INDEX IF NOT EXISTS export_ledger_pending_idx
  ON export_ledger (registration_id)
  WHERE exported_at IS NOT NULL;
