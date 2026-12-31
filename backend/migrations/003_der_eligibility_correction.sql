-- Digital Escape Room eligibility correction.
-- All years of CS, CS with AI, and Computer Applications are eligible.

DO $$
DECLARE
  updated_count INTEGER;
BEGIN
  UPDATE events
     SET eligible_departments = '["B.Sc Computer Science","B.Sc Computer Science with AI","Computer Applications (BCA / B.Sc CA)"]'::jsonb,
         eligible_years = '["First Year","Second Year","Third Year"]'::jsonb,
         eligible_years_by_department = '{}'::jsonb,
         updated_at = now()
   WHERE slug = 'digital-escape-room';

  GET DIAGNOSTICS updated_count = ROW_COUNT;

  IF updated_count <> 1 THEN
    RAISE EXCEPTION 'digital-escape-room eligibility correction expected exactly 1 row, updated %', updated_count;
  END IF;
END $$;