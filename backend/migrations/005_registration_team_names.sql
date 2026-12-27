-- Phase 4C: persist team names alongside registration events.
-- Team names were previously validated but never stored; admin detail views
-- need them. Additive only, nullable for individual events.

ALTER TABLE registration_events
  ADD COLUMN IF NOT EXISTS team_name TEXT
    CHECK (team_name IS NULL OR length(btrim(team_name)) >= 2);
