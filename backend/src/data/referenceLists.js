/**
 * Reference lists mirroring the frontend registration wizard exactly
 * (siteConfig DEPARTMENTS / ACADEMIC_YEARS). Kept in sync with the verified
 * event document; used for server-side field validation.
 */
export const DEPARTMENTS = [
  'Computer Science',
  'Computer Science with AI',
  'Computer Application (BCA)',
  'Microbiology',
  'Biotechnology',
  'Biochemistry',
  'Life Science',
  'B.Com',
]

export const BCOM_SECTIONS = ['A', 'B', 'A & F']

export const ACADEMIC_YEARS = ['First Year', 'Second Year', 'Third Year']

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const REGISTER_NUMBER_PATTERN = /^[A-Z0-9]{4,20}$/
export const PHONE_PATTERN = /^\d{10}$/
export const GAME_UID_PATTERN = /^[A-Za-z0-9-]{4,32}$/
