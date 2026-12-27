/**
 * Reference lists mirroring the frontend registration wizard exactly
 * (siteConfig DEPARTMENTS / ACADEMIC_YEARS). Kept in sync with the verified
 * event document; used for server-side field validation.
 */
export const DEPARTMENTS = [
  'B.Sc Computer Science',
  'B.Sc Computer Science with AI',
  'Computer Applications (BCA / B.Sc CA)',
  'B.Com',
  'Life Science',
  'Other Department',
]

export const ACADEMIC_YEARS = ['First Year', 'Second Year', 'Third Year']

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const REGISTER_NUMBER_PATTERN = /^[A-Z0-9]{4,20}$/
export const PHONE_PATTERN = /^\d{10}$/
export const GAME_UID_PATTERN = /^[A-Za-z0-9-]{4,32}$/
