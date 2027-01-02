import {
  ACADEMIC_YEARS,
  BCOM_SECTIONS,
  DEPARTMENTS,
  EMAIL_PATTERN,
  GAME_UID_PATTERN,
  PHONE_PATTERN,
  REGISTER_NUMBER_PATTERN,
} from '../data/referenceLists.js'

/**
 * Server-side validation mirroring the frontend wizard (utils/validation.js).
 * The frontend contract is never trusted on its own: every rule is enforced
 * here against the authoritative event catalog loaded from the database.
 */

function addError(errors, field, message) {
  errors.push({ field, message })
}

function isStudentEligible(student, event) {
  const department = student?.department
  const year = student?.year ?? student?.academicYear
  if (!department || !year) return false
  if (!event.eligibleDepartments.includes(department)) return false
  const allowedYears =
    event.eligibleYearsByDepartment?.[department] ?? event.eligibleYears
  return allowedYears.includes(year)
}

function validateStudent(student, errors) {
  const name = (student?.name ?? '').trim()
  if (name.length < 2 || name.length > 100) {
    addError(errors, 'student.name', 'Enter your full name (2-100 characters).')
  }

  const regno = (student?.regno ?? '').trim().toUpperCase()
  if (!REGISTER_NUMBER_PATTERN.test(regno)) {
    addError(
      errors,
      'student.regno',
      'Enter a valid register number (4-20 alphanumeric characters).',
    )
  }

  if (!DEPARTMENTS.includes(student?.department ?? '')) {
    addError(errors, 'student.department', 'Select a valid department.')
  }

  let section = null
  if (student?.department === 'B.Com') {
    section = (student?.section ?? '').trim()
    if (!BCOM_SECTIONS.includes(section)) {
      addError(errors, 'student.section', 'Select a valid B.Com section.')
    }
  }

  if (!ACADEMIC_YEARS.includes(student?.year ?? '')) {
    addError(errors, 'student.year', 'Select a valid academic year.')
  }

  const phone = (student?.phone ?? '').replace(/\s+/g, '')
  if (!PHONE_PATTERN.test(phone)) {
    addError(errors, 'student.phone', 'Enter a valid 10-digit mobile number.')
  }

  const email = (student?.email ?? '').trim()
  if (!EMAIL_PATTERN.test(email) || email.length > 160) {
    addError(
      errors,
      'student.email',
      'Enter a valid college email address.',
    )
  }

  return {
    name,
    regno,
    department: student?.department ?? '',
    section,
    academicYear: student?.year ?? '',
    year: student?.year ?? '',
    phone,
    email: email.toLowerCase(),
  }
}

function validateTeamName(teamName, event, errors) {
  const value = (teamName ?? '').trim()
  if (event.hasTeamName) {
    if (value.length < 2 || value.length > 60) {
      addError(
        errors,
        `events.${event.code}.team.teamName`,
        `Enter a team name (2-60 characters) for ${event.name}.`,
      )
    }
  }
  return value
}

function validateSquadTeam(team, event, errors) {
  const teamName = validateTeamName(team?.teamName, event, errors)
  const players = Array.isArray(team?.players) ? team.players : []

  if (players.length !== event.maxMembers) {
    addError(
      errors,
      `events.${event.code}.team.players`,
      `${event.name}: exactly ${event.maxMembers} players are required.`,
    )
  }

  const seenUids = new Set()
  const normalizedPlayers = []
  players.forEach((rawPlayer, index) => {
    const player = rawPlayer ?? {}
    const prefix = `events.${event.code}.team.players[${index}]`

    const name = (player.name ?? '').trim()
    if (name.length < 2 || name.length > 100) {
      addError(errors, `${prefix}.name`, `Enter a valid name for Player ${index + 1}.`)
    }

    const inGameName = (player.inGameName ?? '').trim()
    if (inGameName.length < 2 || inGameName.length > 40) {
      addError(
        errors,
        `${prefix}.inGameName`,
        `Enter an in-game name (2-40 characters) for Player ${index + 1}.`,
      )
    }

    const uid = (player.uid ?? '').trim()
    if (!GAME_UID_PATTERN.test(uid)) {
      addError(
        errors,
        `${prefix}.uid`,
        `Enter a valid UID (4-32 alphanumeric characters) for Player ${index + 1}.`,
      )
    } else if (seenUids.has(uid.toLowerCase())) {
      addError(
        errors,
        `${prefix}.uid`,
        `Duplicate UID (${uid}) within the same team is not allowed.`,
      )
    } else {
      seenUids.add(uid.toLowerCase())
    }

    normalizedPlayers.push({ name, inGameName, uid })
  })

  return { teamName, players: normalizedPlayers }
}

function validateMembersTeam(team, event, errors, leader) {
  const teamName = validateTeamName(team?.teamName, event, errors)
  const members = Array.isArray(team?.members) ? team.members : []

  const expectedMin = event.minMembers - 1
  const expectedMax = event.maxMembers - 1
  if (members.length < expectedMin || members.length > expectedMax) {
    addError(
      errors,
      `events.${event.code}.team.members`,
      `${event.name}: team must have ${event.minMembers === event.maxMembers ? event.minMembers : `${event.minMembers}-${event.maxMembers}`} members including the team leader.`,
    )
  }

  const seenRegNos = new Set([leader.regno])
  const normalizedMembers = []
  members.forEach((rawMember, index) => {
    const member = rawMember ?? {}
    const prefix = `events.${event.code}.team.members[${index}]`
    const memberNumber = index + 2

    const name = (member.name ?? '').trim()
    if (name.length < 2 || name.length > 100) {
      addError(errors, `${prefix}.name`, `Enter a valid full name for Member ${memberNumber}.`)
    }

    const regno = (member.regno ?? '').trim().toUpperCase()
    if (!REGISTER_NUMBER_PATTERN.test(regno)) {
      addError(
        errors,
        `${prefix}.regno`,
        `Enter a valid register number for Member ${memberNumber}.`,
      )
    } else if (seenRegNos.has(regno)) {
      addError(
        errors,
        `${prefix}.regno`,
        `Duplicate register number (${regno}) within the same team is not allowed.`,
      )
    } else {
      seenRegNos.add(regno)
    }

    if (!DEPARTMENTS.includes(member.department ?? '')) {
      addError(errors, `${prefix}.department`, `Select a valid department for Member ${memberNumber}.`)
    }

    if (!ACADEMIC_YEARS.includes(member.year ?? '')) {
      addError(errors, `${prefix}.year`, `Select a valid academic year for Member ${memberNumber}.`)
    } else if (
      DEPARTMENTS.includes(member.department ?? '') &&
      !isStudentEligible({ department: member.department, year: member.year }, event)
    ) {
      addError(
        errors,
        `${prefix}.eligibility`,
        `${event.name}: Member ${memberNumber} (${member.department}, ${member.year}) is not eligible for this event.`,
      )
    }

    const phone = (member.phone ?? '').replace(/\s+/g, '')
    if (!PHONE_PATTERN.test(phone)) {
      addError(errors, `${prefix}.phone`, `Enter a valid 10-digit mobile number for Member ${memberNumber}.`)
    }

    normalizedMembers.push({
      name,
      regno,
      department: member.department ?? '',
      academicYear: member.year ?? '',
      phone,
    })
  })

  return { teamName, members: normalizedMembers }
}

/**
 * Validates the frontend-compatible registration payload against the event
 * catalog loaded from the database. Returns { valid, errors, normalized }.
 */
export function validateRegistrationPayload(payload, eventsByCode) {
  const errors = []

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return {
      valid: false,
      errors: [{ field: 'payload', message: 'A registration payload object is required.' }],
      normalized: null,
    }
  }

  const student = validateStudent(payload.student, errors)

  const rawEvents = payload.events
  if (!Array.isArray(rawEvents) || rawEvents.length === 0) {
    addError(errors, 'events', 'Select at least one event to register.')
    return { valid: false, errors, normalized: null }
  }
  if (rawEvents.length > 8) {
    addError(errors, 'events', 'A registration cannot exceed the 8 available events.')
  }

  const seenCodes = new Set()
  const requests = []

  for (const entry of rawEvents) {
    const code = entry?.id
    const event = eventsByCode.get(code)

    if (!event) {
      addError(
        errors,
        `events[${requests.length}].id`,
        `Unknown event: ${String(code)}.`,
      )
      continue
    }
    if (seenCodes.has(event.code)) {
      addError(errors, `events[${requests.length}].id`, `Event ${event.name} is listed more than once.`)
      continue
    }
    seenCodes.add(event.code)

    if (!isStudentEligible(student, event)) {
      addError(
        errors,
        `events.${event.code}.eligibility`,
        `${event.name}: the student (${student.department || 'unknown department'}, ${student.academicYear || 'unknown year'}) is not eligible for this event.`,
      )
      continue
    }

    const team = entry.team ?? null
    let normalizedTeam = null

    if (event.participationType === 'squad') {
      normalizedTeam = validateSquadTeam(team ?? {}, event, errors)
    } else if (event.participationType === 'team') {
      normalizedTeam = validateMembersTeam(team ?? {}, event, errors, student)
    } else if (team) {
      addError(
        errors,
        `events.${event.code}.team`,
        `${event.name} is an individual event; team details are not accepted.`,
      )
    }

    requests.push({ event, team: normalizedTeam })
  }

  if (requests.length === 0) {
    addError(errors, 'events', 'No eligible events could be registered.')
  }

  const totalFee = requests.reduce((sum, request) => sum + request.event.feeAmount, 0)
  const categories = [...new Set(requests.map((request) => request.event.category))]

  return { valid: errors.length === 0 && requests.length > 0, errors, normalized: { student, requests, totalFee, categories } }
}

export { isStudentEligible }
