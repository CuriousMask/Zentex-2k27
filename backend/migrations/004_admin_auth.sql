-- Phase 4B: admin authentication foundation (additive only).
-- admin_sessions stores SHA-256 hashes of refresh tokens (never raw tokens).
-- admin_users gains brute-force lockout columns. Existing tables and data are
-- preserved; no student/registration structures are touched.

CREATE TABLE IF NOT EXISTS admin_sessions (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id           BIGINT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  refresh_token_hash TEXT NOT NULL UNIQUE CHECK (length(btrim(refresh_token_hash)) = 64),
  expires_at         TIMESTAMPTZ NOT NULL,
  revoked_at         TIMESTAMPTZ,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS admin_sessions_admin_idx ON admin_sessions (admin_id);
CREATE INDEX IF NOT EXISTS admin_sessions_expires_idx ON admin_sessions (expires_at);
CREATE INDEX IF NOT EXISTS admin_sessions_active_idx
  ON admin_sessions (admin_id)
  WHERE revoked_at IS NULL;

DO $$
BEGIN
  ALTER TABLE admin_users
    ADD COLUMN IF NOT EXISTS failed_login_count
      INTEGER NOT NULL DEFAULT 0 CHECK (failed_login_count >= 0);
EXCEPTION
  WHEN duplicate_column THEN NULL;
END $$;

ALTER TABLE admin_users
  ADD COLUMN IF NOT EXISTS locked_until TIMESTAMPTZ;
