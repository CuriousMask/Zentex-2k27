-- ZENTEX 2K27 initial schema (Phase 2)
-- Targets Neon-managed PostgreSQL. Safe to re-run via the migration runner.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------------
-- students: verified college roster entries
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS students (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  full_name     TEXT NOT NULL CHECK (length(btrim(full_name)) > 0),
  register_number TEXT NOT NULL UNIQUE CHECK (length(btrim(register_number)) > 0),
  department    TEXT NOT NULL,
  academic_year TEXT NOT NULL,
  phone         TEXT NOT NULL CHECK (phone ~ '^[0-9]{10}$'),
  college_email TEXT NOT NULL UNIQUE CHECK (college_email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS students_department_idx ON students (department);
CREATE INDEX IF NOT EXISTS students_academic_year_idx ON students (academic_year);

-- ---------------------------------------------------------------------------
-- events: centrally managed ZENTEX 2K27 event configuration (8 events)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS events (
  id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code           TEXT NOT NULL UNIQUE,
  slug           TEXT NOT NULL UNIQUE,
  name           TEXT NOT NULL,
  category       TEXT NOT NULL CHECK (category IN ('technical', 'non-technical')),
  fee_amount     INTEGER NOT NULL CHECK (fee_amount >= 0),
  fee_unit       TEXT NOT NULL,
  fee_label      TEXT NOT NULL,
  participation_type TEXT NOT NULL CHECK (participation_type IN ('individual', 'team', 'squad')),
  participation_label TEXT NOT NULL,
  min_members    INTEGER NOT NULL CHECK (min_members >= 1),
  max_members    INTEGER NOT NULL CHECK (max_members >= 1),
  has_team_name  BOOLEAN NOT NULL DEFAULT FALSE,
  duration       TEXT NOT NULL,
  venue          TEXT NOT NULL,
  eligible_departments JSONB NOT NULL DEFAULT '[]'::jsonb,
  eligible_years JSONB NOT NULL DEFAULT '[]'::jsonb,
  eligible_years_by_department JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT events_member_range_chk CHECK (min_members <= max_members)
);

CREATE INDEX IF NOT EXISTS events_category_idx ON events (category);

-- ---------------------------------------------------------------------------
-- admin_users: future secure admin authentication (hash-only storage)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admin_users (
  id                 BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  username           TEXT NOT NULL UNIQUE CHECK (length(btrim(username)) > 0),
  email              TEXT NOT NULL UNIQUE CHECK (email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  -- Only salted hashes (argon2id/bcrypt) are stored; the length check rejects
  -- short plain-text values from ever entering this column.
  password_hash      TEXT NOT NULL CHECK (length(password_hash) >= 20),
  password_algorithm TEXT NOT NULL DEFAULT 'argon2id',
  role               TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin', 'viewer')),
  is_active          BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at      TIMESTAMPTZ,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- registrations: one submission by a student (leader), spanning one or more events
-- Statuses support manual admin verification: pending -> verified | rejected.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS registrations (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id     BIGINT NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  status         TEXT NOT NULL DEFAULT 'pending'
                   CHECK (status IN ('pending', 'verified', 'rejected')),
  categories     JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_fee      INTEGER NOT NULL CHECK (total_fee >= 0),
  verification_note TEXT,
  verified_by    BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  verified_at    TIMESTAMPTZ,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS registrations_student_idx ON registrations (student_id);
CREATE INDEX IF NOT EXISTS registrations_status_idx ON registrations (status);
CREATE INDEX IF NOT EXISTS registrations_created_at_idx ON registrations (created_at);

-- ---------------------------------------------------------------------------
-- registration_events: events chosen within a registration (fee snapshot)
-- leader_register_number blocks the same leader registering for the same
-- event twice across separate registrations.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS registration_events (
  registration_id UUID NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
  event_id        BIGINT NOT NULL REFERENCES events(id) ON DELETE RESTRICT,
  leader_register_number TEXT NOT NULL,
  fee_amount      INTEGER NOT NULL CHECK (fee_amount >= 0),
  fee_label      TEXT NOT NULL,
  participation_label TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (registration_id, event_id),
  CONSTRAINT registration_events_leader_unique UNIQUE (event_id, leader_register_number)
);

CREATE INDEX IF NOT EXISTS registration_events_event_idx ON registration_events (event_id);
CREATE INDEX IF NOT EXISTS registration_events_leader_idx ON registration_events (leader_register_number);

-- ---------------------------------------------------------------------------
-- registration_members: individual + team participant rows per event
-- (leader, teammates, and Campus Clash players incl. IGN/UID)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS registration_members (
  id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  registration_id UUID NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
  event_id        BIGINT NOT NULL REFERENCES events(id) ON DELETE RESTRICT,
  role            TEXT NOT NULL CHECK (role IN ('leader', 'member', 'player')),
  full_name       TEXT NOT NULL CHECK (length(btrim(full_name)) > 0),
  register_number TEXT NOT NULL CHECK (length(btrim(register_number)) > 0),
  department      TEXT,
  academic_year   TEXT,
  phone           TEXT,
  in_game_name    TEXT,
  game_uid        TEXT,
  extra           JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT registration_members_unique_within_event
    UNIQUE (registration_id, event_id, register_number)
);

CREATE INDEX IF NOT EXISTS registration_members_registration_idx ON registration_members (registration_id);
CREATE INDEX IF NOT EXISTS registration_members_event_idx ON registration_members (event_id);
CREATE INDEX IF NOT EXISTS registration_members_register_number_idx ON registration_members (register_number);

-- ---------------------------------------------------------------------------
-- admin_audit_logs: future tracking of admin actions (verification, etc.)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  admin_id    BIGINT NOT NULL REFERENCES admin_users(id) ON DELETE RESTRICT,
  action      TEXT NOT NULL CHECK (length(btrim(action)) > 0),
  entity_type TEXT NOT NULL,
  entity_id   TEXT,
  details     JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS admin_audit_logs_admin_idx ON admin_audit_logs (admin_id);
CREATE INDEX IF NOT EXISTS admin_audit_logs_created_at_idx ON admin_audit_logs (created_at);
CREATE INDEX IF NOT EXISTS admin_audit_logs_action_idx ON admin_audit_logs (action);
