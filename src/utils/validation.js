import { isStudentEligibleForEvent } from '../data/events.js'

export function validateStudentField(field, student) {
  if (field === 'name') {
    return (student.name || '').trim().length >= 2 ? '' : 'Enter your full name.'
  }
  if (field === 'regno') {
    const reg = (student.regno || '').trim().toUpperCase()
    return /^[A-Z0-9]{4,20}$/.test(reg)
      ? ''
      : 'Enter a valid register number (4–20 alphanumeric characters).'
  }
  if (field === 'department') {
    return student.department ? '' : 'Select your department.'
  }
  if (field === 'section') {
    if (student.department !== 'B.Com') return ''
    return student.section ? '' : 'Select your B.Com section.'
  }
  if (field === 'year') {
    return student.year ? '' : 'Select your academic year.'
  }
  if (field === 'phone') {
    const clean = (student.phone || '').replace(/\s+/g, '')
    return /^\d{10}$/.test(clean) ? '' : 'Enter a valid 10-digit mobile number.'
  }
  if (field === 'email') {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((student.email || '').trim())
      ? ''
      : 'Enter a valid college email address.'
  }
  return ''
}

export function validateAllStudentFields(student) {
  const fields = ['name', 'regno', 'department', 'section', 'year', 'phone', 'email']
  const errors = {}
  let valid = true
  for (const field of fields) {
    const msg = validateStudentField(field, student)
    if (msg) {
      errors[field] = msg
      valid = false
    }
  }
  return { valid, errors }
}

export function validateTeams(teamEvents, teams, leader) {
  for (const ev of teamEvents) {
    const team = teams[ev.id]
    if (!team) {
      return `Please complete team details for ${ev.name}.`
    }
    if (ev.hasTeamName && !(team.teamName || '').trim()) {
      return `Enter a Team Name for ${ev.name}.`
    }
    if (!isStudentEligibleForEvent(leader, ev)) {
      return `${ev.name}: Team Leader (${leader.department}, ${leader.year}) is not eligible for this event.`
    }

    if (ev.customTeamForm === 'campus-clash') {
      const players = team.players || []
      if (players.length !== 4) {
        return `${ev.name}: Exactly 4 players are required.`
      }
      const seenUids = new Set()
      for (let idx = 0; idx < 4; idx += 1) {
        const p = players[idx] || {}
        const num = idx + 1
        if (!(p.name || '').trim() || p.name.trim().length < 2) {
          return `${ev.name}: Enter Name for Player ${num}.`
        }
        if (!(p.inGameName || '').trim()) {
          return `${ev.name}: Enter In-Game Name for Player ${num}.`
        }
        const uid = (p.uid || '').trim()
        if (!uid) {
          return `${ev.name}: Enter UID for Player ${num}.`
        }
        if (seenUids.has(uid.toLowerCase())) {
          return `${ev.name}: Duplicate UID (${uid}) within the same team is not allowed.`
        }
        seenUids.add(uid.toLowerCase())
      }
      continue
    }

    if (team.memberCount < ev.minMembers || team.memberCount > ev.maxMembers) {
      return `${ev.name}: Team size must be ${ev.minMembers === ev.maxMembers ? ev.minMembers : `${ev.minMembers}–${ev.maxMembers}`} members.`
    }

    const seenRegNos = new Set([(leader.regno || '').trim().toUpperCase()])
    for (let idx = 1; idx < team.memberCount; idx += 1) {
      const m = team.members[idx] || {}
      const num = idx + 1
      if (!(m.name || '').trim() || m.name.trim().length < 2) {
        return `${ev.name}: Enter full name for Member ${num}.`
      }
      const reg = (m.regno || '').trim().toUpperCase()
      if (!/^[A-Z0-9]{4,20}$/.test(reg)) {
        return `${ev.name}: Enter a valid register number for Member ${num}.`
      }
      if (seenRegNos.has(reg)) {
        return `${ev.name}: Duplicate register number (${reg}) within the same team is not allowed.`
      }
      seenRegNos.add(reg)
      if (!m.department || !m.year) {
        return `${ev.name}: Select department and academic year for Member ${num}.`
      }
      if (!isStudentEligibleForEvent({ department: m.department, year: m.year }, ev)) {
        return `${ev.name}: Member ${num} (${m.department}, ${m.year}) is not eligible for this event.`
      }
      const phone = (m.phone || '').replace(/\s+/g, '')
      if (!/^\d{10}$/.test(phone)) {
        return `${ev.name}: Enter a valid 10-digit mobile number for Member ${num}.`
      }
    }
  }
  return ''
}
