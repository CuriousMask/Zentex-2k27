-- 007_course_and_bcom_section.sql
-- Forward-only migration to:
-- 1. Add nullable `section` column to `students` and `registration_members` for B.Com sections (A, B, A & F).
-- 2. Update `events.eligible_departments` to match the updated course list.

ALTER TABLE students
  ADD COLUMN IF NOT EXISTS section TEXT NULL;

ALTER TABLE registration_members
  ADD COLUMN IF NOT EXISTS section TEXT NULL;

UPDATE events
SET eligible_departments = '["Computer Science", "Computer Science with AI", "Computer Application (BCA)"]'::jsonb
WHERE code IN ('IDEA2WEB', 'CODECRAFT', 'DIGITAL ESCAPE ROOM', 'CAMPUS CLASH');

UPDATE events
SET eligible_departments = '["Computer Science", "Computer Science with AI", "Computer Application (BCA)", "B.Com"]'::jsonb
WHERE code IN ('NEWSNOVA', 'AD FUSION');

UPDATE events
SET
  eligible_departments = '["Computer Science", "Computer Science with AI", "Computer Application (BCA)", "Microbiology", "Biotechnology", "Biochemistry", "Life Science"]'::jsonb,
  eligible_years_by_department = '{"Microbiology": ["Third Year"], "Biotechnology": ["Third Year"], "Biochemistry": ["Third Year"], "Life Science": ["Third Year"]}'::jsonb
WHERE code IN ('PIXEL BLOOM', 'MEMORY BLITZ');
