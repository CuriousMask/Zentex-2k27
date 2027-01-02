import test from 'node:test'
import assert from 'node:assert/strict'
import { EVENTS_CATALOG, EVENTS_CATALOG_SIZE } from '../src/data/eventsCatalog.js'

/**
 * Approved eligibility snapshot for all 8 ZENTEX 2K27 events.
 * Digital Escape Room: Computer Science and Applications only (no CS-AI),
 * all academic years. Every other event keeps its approved configuration,
 * including the explicitly approved 'Computer Science with AI' entries.
 */
const CS = 'Computer Science'
const CSAI = 'Computer Science with AI'
const CA = 'Computer Application (BCA)'
const BCOM = 'B.Com'
const LIFE = 'Life Science'
const ALL_YEARS = ['First Year', 'Second Year', 'Third Year']

const EXPECTED = {
  IDEA2WEB: {
    category: 'technical', feeAmount: 50, feeUnit: 'Team',
    participationType: 'team', minMembers: 2, maxMembers: 2, hasTeamName: true,
    departments: [CS, CSAI, CA], years: ALL_YEARS, yearOverrides: {},
  },
  CODECRAFT: {
    category: 'technical', feeAmount: 50, feeUnit: 'Team',
    participationType: 'team', minMembers: 2, maxMembers: 2, hasTeamName: true,
    departments: [CS, CSAI, CA], years: ALL_YEARS, yearOverrides: {},
  },
  'DIGITAL ESCAPE ROOM': {
    category: 'technical', feeAmount: 30, feeUnit: 'Participant',
    participationType: 'individual', minMembers: 1, maxMembers: 1, hasTeamName: false,
    departments: [CS, CSAI, CA], years: ALL_YEARS, yearOverrides: {},
  },
  NEWSNOVA: {
    category: 'technical', feeAmount: 50, feeUnit: 'Team',
    participationType: 'team', minMembers: 2, maxMembers: 2, hasTeamName: true,
    departments: [CS, CSAI, CA, BCOM], years: ALL_YEARS,
    yearOverrides: { [BCOM]: ['Third Year'] },
  },
  'PIXEL BLOOM': {
    category: 'non-technical', feeAmount: 30, feeUnit: 'Participant',
    participationType: 'individual', minMembers: 1, maxMembers: 1, hasTeamName: false,
    departments: [CS, CSAI, CA, 'Microbiology', 'Biotechnology', 'Biochemistry', LIFE],
    years: ALL_YEARS,
    yearOverrides: {
      Microbiology: ['Third Year'],
      Biotechnology: ['Third Year'],
      Biochemistry: ['Third Year'],
      [LIFE]: ['Third Year'],
    },
  },
  'AD FUSION': {
    category: 'non-technical', feeAmount: 100, feeUnit: 'Team',
    participationType: 'team', minMembers: 3, maxMembers: 4, hasTeamName: true,
    departments: [CS, CSAI, CA, BCOM], years: ALL_YEARS,
    yearOverrides: { [BCOM]: ['Third Year'] },
  },
  'MEMORY BLITZ': {
    category: 'non-technical', feeAmount: 30, feeUnit: 'Participant',
    participationType: 'individual', minMembers: 1, maxMembers: 1, hasTeamName: false,
    departments: [CS, CSAI, CA, 'Microbiology', 'Biotechnology', 'Biochemistry', LIFE],
    years: ALL_YEARS,
    yearOverrides: {
      Microbiology: ['Third Year'],
      Biotechnology: ['Third Year'],
      Biochemistry: ['Third Year'],
      [LIFE]: ['Third Year'],
    },
  },
  'CAMPUS CLASH': {
    category: 'non-technical', feeAmount: 100, feeUnit: 'Squad',
    participationType: 'squad', minMembers: 4, maxMembers: 4, hasTeamName: true,
    departments: [CS, CSAI, CA], years: ['First Year', 'Second Year', 'Third Year'],
    yearOverrides: {},
  },
}

test('catalog exposes exactly the 8 approved events with unique codes/slugs', () => {
  assert.equal(EVENTS_CATALOG_SIZE, 8)
  assert.equal(new Set(EVENTS_CATALOG.map((e) => e.code)).size, 8)
  assert.equal(new Set(EVENTS_CATALOG.map((e) => e.slug)).size, 8)
})

for (const [code, expected] of Object.entries(EXPECTED)) {
  test(`catalog eligibility snapshot: ${code}`, () => {
    const event = EVENTS_CATALOG.find((e) => e.code === code)
    assert.ok(event, `missing event ${code} in catalog`)

    assert.equal(event.category, expected.category)
    assert.equal(event.feeAmount, expected.feeAmount)
    assert.equal(event.feeUnit, expected.feeUnit)
    assert.equal(event.participationType, expected.participationType)
    assert.equal(event.minMembers, expected.minMembers)
    assert.equal(event.maxMembers, expected.maxMembers)
    assert.equal(event.hasTeamName, expected.hasTeamName)

    assert.deepEqual(event.eligibleDepartments, expected.departments)
    assert.deepEqual(event.eligibleYears, expected.years)
    assert.deepEqual(event.eligibleYearsByDepartment, expected.yearOverrides)
  })
}

test('digital escape room catalog includes CS, CS with AI, and CA', () => {
  const der = EVENTS_CATALOG.find((e) => e.code === 'DIGITAL ESCAPE ROOM')
  assert.deepEqual(der.eligibleDepartments, [CS, CSAI, CA])
  assert.equal(der.eligibleDepartments.includes(CSAI), true)
})
