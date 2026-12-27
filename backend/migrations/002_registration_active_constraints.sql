-- Phase 3: active-registration integrity.
-- Mirrors registration status onto the per-event/member child rows so partial
-- unique indexes can enforce "one ACTIVE registration per student per event"
-- (active = pending or verified). Rejected history is retained and allows a
-- fresh submission because its rows leave the partial indexes.

ALTER TABLE registration_events
  ADD COLUMN registration_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (registration_status IN ('pending', 'verified', 'rejected'));

ALTER TABLE registration_members
  ADD COLUMN registration_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (registration_status IN ('pending', 'verified', 'rejected'));

-- Campus Clash players have no register number; member rows for them store
-- register_number = NULL, so relax the NOT NULL + format guard accordingly.
ALTER TABLE registration_members
  ALTER COLUMN register_number DROP NOT NULL;
ALTER TABLE registration_members
  DROP CONSTRAINT IF EXISTS registration_members_register_number_check;

-- Replace the strict leader uniqueness with an ACTIVE-only partial unique index
-- (a rejected registration no longer blocks a new attempt).
ALTER TABLE registration_events
  DROP CONSTRAINT IF EXISTS registration_events_leader_unique;

CREATE UNIQUE INDEX IF NOT EXISTS registration_events_active_leader_uidx
  ON registration_events (event_id, leader_register_number)
  WHERE registration_status IN ('pending', 'verified');

-- One active row per register number per event across leaders AND teammates.
CREATE UNIQUE INDEX IF NOT EXISTS registration_members_active_register_uidx
  ON registration_members (event_id, register_number)
  WHERE registration_status IN ('pending', 'verified')
    AND register_number IS NOT NULL;

-- No duplicate player UID inside one submitted team.
CREATE UNIQUE INDEX IF NOT EXISTS registration_members_uid_within_team_uidx
  ON registration_members (registration_id, event_id, lower(game_uid))
  WHERE game_uid IS NOT NULL;

-- A Free Fire UID cannot join more than one active Campus Clash team.
CREATE UNIQUE INDEX IF NOT EXISTS registration_members_active_uid_uidx
  ON registration_members (event_id, lower(game_uid))
  WHERE game_uid IS NOT NULL
    AND registration_status IN ('pending', 'verified');

CREATE INDEX IF NOT EXISTS registration_events_status_idx
  ON registration_events (registration_status);
CREATE INDEX IF NOT EXISTS registration_members_status_idx
  ON registration_members (registration_status);
