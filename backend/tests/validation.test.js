import test from 'node:test'
import assert from 'node:assert/strict'
import {
  validateRegistrationPayload,
} from '../src/validation/registrationValidation.js'

const CS = 'Computer Science'
const CSAI = 'Computer Science with AI'
const CA = 'Computer Application (BCA)'
const BCOM = 'B.Com'

function eventFixture(overrides = {}) {
  return {
    id: 1,
    code: 'DIGITAL ESCAPE ROOM',
    slug: 'digital-escape-room',
    name: 'DIGITAL ESCAPE ROOM',
    category: 'technical',
    feeAmount: 30,
    participationType: 'individual',
    participationLabel: 'Individual',
    minMembers: 1,
    maxMembers: 1,
    hasTeamName: false,
    eligibleDepartments: [CS, CSAI, CA],
    eligibleYears: ['First Year', 'Second Year', 'Third Year'],
    eligibleYearsByDepartment: {},
    ...overrides,
  }
}

const DER = eventFixture({
  eligibleDepartments: [CS, CSAI, CA],
})
const CLASH = eventFixture({
  id: 2,
  code: 'CAMPUS CLASH',
  slug: 'campus-clash',
  name: 'CAMPUS CLASH',
  category: 'non-technical',
  feeAmount: 100,
  participationType: 'squad',
  participationLabel: '4-Member Squad',
  minMembers: 4,
  maxMembers: 4,
  hasTeamName: true,
  eligibleDepartments: [CS, CSAI, CA],
  eligibleYears: ['First Year', 'Second Year', 'Third Year'],
})
const CODECRAFT = eventFixture({
  id: 3,
  code: 'CODECRAFT',
  slug: 'codecraft',
  name: 'CODECRAFT',
  participationType: 'team',
  participationLabel: '2 Members',
  minMembers: 2,
  maxMembers: 2,
  hasTeamName: true,
})
const NEWSNOVA = eventFixture({
  id: 4,
  code: 'NEWSNOVA',
  slug: 'newsnova',
  name: 'NEWSNOVA',
  participationType: 'team',
  participationLabel: 'Exactly 2 Members',
  minMembers: 2,
  maxMembers: 2,
  hasTeamName: true,
  eligibleDepartments: [CS, CSAI, CA, BCOM],
  eligibleYearsByDepartment: { [BCOM]: ['Third Year'] },
})
const IDEA2WEB = eventFixture({
  id: 5,
  code: 'IDEA2WEB',
  slug: 'idea2web',
  name: 'IDEA2WEB',
  participationType: 'team',
  participationLabel: '2 Members',
  minMembers: 2,
  maxMembers: 2,
  hasTeamName: true,
})
const MEMORY_BLITZ = eventFixture({
  id: 6,
  code: 'MEMORY BLITZ',
  slug: 'memory-blitz',
  name: 'MEMORY BLITZ',
  category: 'non-technical',
  feeAmount: 30,
})
const PIXEL_BLOOM = eventFixture({
  id: 7,
  code: 'PIXEL BLOOM',
  slug: 'pixel-bloom',
  name: 'PIXEL BLOOM',
  category: 'non-technical',
  feeAmount: 30,
  eligibleDepartments: [CS, CSAI, CA, 'Life Science'],
  eligibleYearsByDepartment: { 'Life Science': ['Third Year'] },
})
const AD_FUSION = eventFixture({
  id: 8,
  code: 'AD FUSION',
  slug: 'ad-fusion',
  name: 'AD FUSION',
  category: 'non-technical',
  feeAmount: 100,
  participationType: 'team',
  participationLabel: '3–4 Members',
  minMembers: 3,
  maxMembers: 4,
  hasTeamName: true,
  eligibleDepartments: [CS, CSAI, CA, BCOM],
  eligibleYearsByDepartment: { [BCOM]: ['Third Year'] },
})

const EVENTS_BY_CODE = new Map([
  [IDEA2WEB.code, IDEA2WEB],
  [CODECRAFT.code, CODECRAFT],
  [DER.code, DER],
  [NEWSNOVA.code, NEWSNOVA],
  [PIXEL_BLOOM.code, PIXEL_BLOOM],
  [AD_FUSION.code, AD_FUSION],
  [MEMORY_BLITZ.code, MEMORY_BLITZ],
  [CLASH.code, CLASH],
])

function baseStudent(overrides = {}) {
  return {
    name: 'Test Student',
    regno: '24CS1001',
    department: CS,
    year: 'Second Year',
    phone: '9876543210',
    email: 'student@npsbasc.edu.in',
    ...overrides,
  }
}

function squadTeam(overrides = {}) {
  return {
    teamName: 'Night Squad',
    players: [
      { name: 'Player One', inGameName: 'NOVA1', uid: '111111111' },
      { name: 'Player Two', inGameName: 'NOVA2', uid: '222222222' },
      { name: 'Player Three', inGameName: 'NOVA3', uid: '333333333' },
      { name: 'Player Four', inGameName: 'NOVA4', uid: '444444444' },
    ],
    ...overrides,
  }
}

test('valid multi-event payload (individual + campus clash squad) passes validation', () => {
  const result = validateRegistrationPayload(
    {
      student: baseStudent(),
      events: [
        { id: DER.code, team: null },
        { id: CLASH.code, team: squadTeam() },
      ],
    },
    EVENTS_BY_CODE,
  )
  assert.equal(result.valid, true)
  assert.equal(result.errors.length, 0)
  assert.equal(result.normalized.totalFee, DER.feeAmount + CLASH.feeAmount)
  assert.equal(result.normalized.requests.length, 2)
  assert.equal(result.normalized.requests[1].team.players.length, 4)
})

test('missing required student fields are reported per field', () => {
  const result = validateRegistrationPayload(
    {
      student: { name: '', regno: 'A1', department: '', year: '', phone: '123', email: 'nope' },
      events: [{ id: DER.code, team: null }],
    },
    EVENTS_BY_CODE,
  )
  assert.equal(result.valid, false)
  const fields = result.errors.map((e) => e.field)
  for (const expected of [
    'student.name',
    'student.regno',
    'student.department',
    'student.year',
    'student.phone',
    'student.email',
  ]) {
    assert.ok(fields.includes(expected), `missing error for ${expected}`)
  }
})

test('payload without events is rejected', () => {
  const result = validateRegistrationPayload(
    { student: baseStudent(), events: [] },
    EVENTS_BY_CODE,
  )
  assert.equal(result.valid, false)
  assert.ok(result.errors.some((e) => e.field === 'events'))
})

test('unknown and duplicated event ids are rejected', () => {
  const result = validateRegistrationPayload(
    {
      student: baseStudent(),
      events: [
        { id: 'NOT_AN_EVENT', team: null },
        { id: DER.code, team: null },
        { id: DER.code, team: null },
      ],
    },
    EVENTS_BY_CODE,
  )
  assert.equal(result.valid, false)
  assert.ok(result.errors.some((e) => /Unknown event/.test(e.message)))
  assert.ok(result.errors.some((e) => /listed more than once/.test(e.message)))
})

test('campus clash accepts all years across all Computer Science-related departments', () => {
  for (const department of [CS, CSAI, CA]) {
    for (const year of ['First Year', 'Second Year', 'Third Year']) {
      const result = validateRegistrationPayload(
        {
          student: baseStudent({ department, year }),
          events: [{ id: CLASH.code, team: squadTeam() }],
        },
        EVENTS_BY_CODE,
      )
      assert.equal(result.valid, true, `Expected ${department} (${year}) to be eligible`)
    }
  }
})

test('campus clash rejects ineligible departments (B.Com)', () => {
  const result = validateRegistrationPayload(
    {
      student: baseStudent({ department: BCOM }),
      events: [{ id: CLASH.code, team: squadTeam() }],
    },
    EVENTS_BY_CODE,
  )
  assert.equal(result.valid, false)
})

test('digital escape room rejects B.Com students (CS & CA only, all years)', () => {
  const result = validateRegistrationPayload(
    {
      student: baseStudent({ department: BCOM, year: 'Third Year' }),
      events: [{ id: DER.code, team: null }],
    },
    EVENTS_BY_CODE,
  )
  assert.equal(result.valid, false)
  assert.ok(result.errors.some((e) => e.field === 'events.DIGITAL ESCAPE ROOM.eligibility'))
})

test('digital escape room accepts CS, CS with AI, and CA students in every academic year', () => {
  for (const department of [CS, CSAI, CA]) {
    for (const year of ['First Year', 'Second Year', 'Third Year']) {
      const result = validateRegistrationPayload(
        {
          student: baseStudent({ department, year }),
          events: [{ id: DER.code, team: null }],
        },
        EVENTS_BY_CODE,
      )
      assert.equal(result.valid, true, `${department} / ${year} must be eligible`)
    }
  }
})

test('computer science with AI students remain eligible for explicitly approved events', () => {
  const codes = [
    'IDEA2WEB',
    'CODECRAFT',
    'NEWSNOVA',
    'PIXEL BLOOM',
    'AD FUSION',
    'MEMORY BLITZ',
    'CAMPUS CLASH',
  ]
  for (const code of codes) {
    const event = EVENTS_BY_CODE.get(code)
    assert.ok(event, `fixture missing for ${code}`)

    let entry
    if (event.participationType === 'squad') {
      entry = { id: code, team: squadTeam() }
    } else if (event.participationType === 'team') {
      const memberCount = event.minMembers - 1
      const members = Array.from({ length: memberCount }, (_, i) => ({
        name: `AI Team Member ${i + 2}`,
        regno: `24CS30${i}${i + 2}`,
        department: CSAI,
        year: 'Second Year',
        phone: `900000${1001 + i}`,
      }))
      entry = { id: code, team: { teamName: 'AI Crew', members } }
    } else {
      entry = { id: code, team: null }
    }

    const result = validateRegistrationPayload(
      { student: baseStudent({ department: CSAI }), events: [entry] },
      EVENTS_BY_CODE,
    )
    assert.equal(result.valid, true, `${code} must accept CS-AI students`)
  }
})

test('newsnova accepts third-year B.Com but rejects first-year B.Com', () => {
  const ok = validateRegistrationPayload(
    {
      student: baseStudent({ department: BCOM, year: 'Third Year' }),
      events: [{ id: NEWSNOVA.code, team: { teamName: 'News Crew', members: [] } }],
    },
    EVENTS_BY_CODE,
  )
  assert.equal(ok.valid, false, 'member rows must still be complete for a team event')
  assert.ok(ok.errors.every((e) => !/eligibility/.test(e.field)), 'leader eligibility must pass')

  const rejected = validateRegistrationPayload(
    {
      student: baseStudent({ department: BCOM, year: 'First Year' }),
      events: [{ id: NEWSNOVA.code, team: { teamName: 'News Crew', members: [] } }],
    },
    EVENTS_BY_CODE,
  )
  assert.ok(rejected.errors.some((e) => /not eligible/.test(e.message)))
})

test('campus clash team data: all 13 fields are enforced', () => {
  const missingName = squadTeam()
  missingName.players[0].name = ' '
  const r1 = validateRegistrationPayload(
    { student: baseStudent(), events: [{ id: CLASH.code, team: missingName }] },
    EVENTS_BY_CODE,
  )
  assert.ok(r1.errors.some((e) => e.field === 'events.CAMPUS CLASH.team.players[0].name'))

  const missingIgn = squadTeam()
  missingIgn.players[1].inGameName = ''
  const r2 = validateRegistrationPayload(
    { student: baseStudent(), events: [{ id: CLASH.code, team: missingIgn }] },
    EVENTS_BY_CODE,
  )
  assert.ok(r2.errors.some((e) => e.field === 'events.CAMPUS CLASH.team.players[1].inGameName'))

  const missingUid = squadTeam()
  missingUid.players[2].uid = ''
  const r3 = validateRegistrationPayload(
    { student: baseStudent(), events: [{ id: CLASH.code, team: missingUid }] },
    EVENTS_BY_CODE,
  )
  assert.ok(r3.errors.some((e) => e.field === 'events.CAMPUS CLASH.team.players[2].uid'))

  const r4 = validateRegistrationPayload(
    { student: baseStudent(), events: [{ id: CLASH.code, team: { teamName: '', players: squadTeam().players } }] },
    EVENTS_BY_CODE,
  )
  assert.ok(r4.errors.some((e) => e.field === 'events.CAMPUS CLASH.team.teamName'))
})

test('campus clash requires exactly four players', () => {
  const three = squadTeam({ players: squadTeam().players.slice(0, 3) })
  const result = validateRegistrationPayload(
    { student: baseStudent(), events: [{ id: CLASH.code, team: three }] },
    EVENTS_BY_CODE,
  )
  assert.equal(result.valid, false)
  assert.ok(result.errors.some((e) => /exactly 4 players/.test(e.message)))
})

test('duplicate player UIDs within a campus clash team are rejected', () => {
  const dup = squadTeam()
  dup.players[3].uid = dup.players[0].uid
  const result = validateRegistrationPayload(
    { student: baseStudent(), events: [{ id: CLASH.code, team: dup }] },
    EVENTS_BY_CODE,
  )
  assert.equal(result.valid, false)
  assert.ok(result.errors.some((e) => /Duplicate UID/.test(e.message)))
})

test('individual events reject team payloads', () => {
  const result = validateRegistrationPayload(
    {
      student: baseStudent(),
      events: [{ id: DER.code, team: squadTeam() }],
    },
    EVENTS_BY_CODE,
  )
  assert.equal(result.valid, false)
  assert.ok(result.errors.some((e) => /individual event/.test(e.message)))
})

test('generic team events enforce member completeness and leader duplicate regnos', () => {
  const incomplete = validateRegistrationPayload(
    {
      student: baseStudent(),
      events: [{ id: CODECRAFT.code, team: { teamName: 'Team A', members: [] } }],
    },
    EVENTS_BY_CODE,
  )
  assert.equal(incomplete.valid, false)
  assert.ok(incomplete.errors.some((e) => /team must have 2 members/.test(e.message)))

  const leaderDuplicate = validateRegistrationPayload(
    {
      student: baseStudent({ regno: '24CS1001' }),
      events: [
        {
          id: CODECRAFT.code,
          team: {
            teamName: 'Team A',
            members: [{ name: 'Second Member', regno: '24cs1001', department: CS, year: 'Second Year', phone: '9000000001' }],
          },
        },
      ],
    },
    EVENTS_BY_CODE,
  )
  assert.equal(leaderDuplicate.valid, false)
  assert.ok(leaderDuplicate.errors.some((e) => /Duplicate register number/.test(e.message)))

  const invalidPhone = validateRegistrationPayload(
    {
      student: baseStudent(),
      events: [
        {
          id: CODECRAFT.code,
          team: {
            teamName: 'Team A',
            members: [{ name: 'Second Member', regno: '24CS1002', department: CS, year: 'Second Year', phone: '12345' }],
          },
        },
      ],
    },
    EVENTS_BY_CODE,
  )
  assert.equal(invalidPhone.valid, false)
  assert.ok(invalidPhone.errors.some((e) => /10-digit mobile number/.test(e.message)))

  const validTeam = validateRegistrationPayload(
    {
      student: baseStudent(),
      events: [
        {
          id: CODECRAFT.code,
          team: {
            teamName: 'Team A',
            members: [{ name: 'Second Member', regno: '24CS1002', department: CS, year: 'Second Year', phone: '9000000001' }],
          },
        },
      ],
    },
    EVENTS_BY_CODE,
  )
  assert.equal(validTeam.valid, true)
})

test('non-object payloads are rejected without throwing', () => {
  for (const bad of [null, undefined, 'string', 42, []]) {
    const result = validateRegistrationPayload(bad, EVENTS_BY_CODE)
    assert.equal(result.valid, false)
    assert.ok(result.errors.length >= 1)
  }
})

test('B.Com requires a valid section (A, B, or A & F)', () => {
  const team = {
    teamName: 'Commerce Squad',
    members: [{ name: 'Teammate', regno: '24BC9999', department: BCOM, year: 'Third Year', phone: '9876543211' }],
  }
  for (const section of ['A', 'B', 'A & F']) {
    const ok = validateRegistrationPayload(
      {
        student: baseStudent({ department: BCOM, section, year: 'Third Year' }),
        events: [{ id: NEWSNOVA.code, team }],
      },
      EVENTS_BY_CODE,
    )
    assert.equal(ok.valid, true, `Expected B.Com section ${section} to be valid`)
    assert.equal(ok.normalized.student.section, section)
  }

  const missing = validateRegistrationPayload(
    {
      student: baseStudent({ department: BCOM, year: 'Third Year' }),
      events: [{ id: NEWSNOVA.code, team }],
    },
    EVENTS_BY_CODE,
  )
  assert.equal(missing.valid, false)
  assert.ok(missing.errors.some((e) => e.field === 'student.section'))

  const invalid = validateRegistrationPayload(
    {
      student: baseStudent({ department: BCOM, section: 'C', year: 'Third Year' }),
      events: [{ id: NEWSNOVA.code, team }],
    },
    EVENTS_BY_CODE,
  )
  assert.equal(invalid.valid, false)
  assert.ok(invalid.errors.some((e) => e.field === 'student.section'))
})

test('Pixel Bloom and Memory Blitz accept Life Science courses in Third Year only', () => {
  const lifeDepts = ['Microbiology', 'Biotechnology', 'Biochemistry', 'Life Science']
  const yearOverrides = {
    Microbiology: ['Third Year'],
    Biotechnology: ['Third Year'],
    Biochemistry: ['Third Year'],
    'Life Science': ['Third Year'],
  }
  const pixelBloom = eventFixture({
    id: 5,
    code: 'PIXEL BLOOM',
    slug: 'pixel-bloom',
    name: 'PIXEL BLOOM',
    category: 'non-technical',
    eligibleDepartments: [CS, CSAI, CA, ...lifeDepts],
    eligibleYearsByDepartment: yearOverrides,
  })
  const memoryBlitz = eventFixture({
    id: 7,
    code: 'MEMORY BLITZ',
    slug: 'memory-blitz',
    name: 'MEMORY BLITZ',
    category: 'non-technical',
    eligibleDepartments: [CS, CSAI, CA, ...lifeDepts],
    eligibleYearsByDepartment: yearOverrides,
  })
  const byCode = new Map([
    [pixelBloom.code, pixelBloom],
    [memoryBlitz.code, memoryBlitz],
  ])

  for (const ev of [pixelBloom, memoryBlitz]) {
    for (const department of lifeDepts) {
      const ok = validateRegistrationPayload(
        { student: baseStudent({ department, year: 'Third Year' }), events: [{ id: ev.code, team: null }] },
        byCode,
      )
      assert.equal(ok.valid, true, `${ev.code} should accept ${department} Third Year`)

      const bad = validateRegistrationPayload(
        { student: baseStudent({ department, year: 'Second Year' }), events: [{ id: ev.code, team: null }] },
        byCode,
      )
      assert.equal(bad.valid, false, `${ev.code} should reject ${department} Second Year`)
    }
  }
})
