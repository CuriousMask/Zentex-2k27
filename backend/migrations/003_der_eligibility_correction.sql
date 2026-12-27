-- Phase 3 review: Digital Escape Room eligibility correction.
-- Approved requirement: Computer Science and Applications students only,
-- across all academic years. 'B.Sc Computer Science with AI' was carried over
-- from a broad copy and is NOT part of this event's approved eligibility,
-- so it is removed here. All other events keep their approved configuration.

DO $$
DECLARE
  updated_count INTEGER;
BEGIN
  UPDATE events
     SET eligible_departments = '["B.Sc Computer Science","Computer Applications (BCA / B.Sc CA)"]'::jsonb,
         eligible_years = '["First Year","Second Year","Third Year"]'::jsonb,
         eligible_years_by_department = '{}'::jsonb,
         updated_at = now()
   WHERE slug = 'digital-escape-room';

  GET DIAGNOSTICS updated_count = ROW_COUNT;

  IF updated_count <> 1 THEN
    RAISE EXCEPTION 'digital-escape-room eligibility correction expected exactly 1 row, updated %', updated_count;
  END IF;
END $$;
