import { getPool, query } from '../db/pool.js'
import { HttpError } from '../utils/httpError.js'
import { writeAudit } from './audit.service.js'
import { ACADEMIC_YEARS, DEPARTMENTS } from '../data/referenceLists.js'

/**
 * Admin registration management (Phase 4C).
 * - Every query is parameterized; filter values are validated enums/patterns.
 * - Status transitions are pending -> verified | rejected only, executed in a
 *   single transaction across registrations, registration_events and
 *   registration_members, with an admin_audit_logs record in the same commit.
 * - No authentication material (hashes, tokens) is ever selected or returned.
 */

const REGISTRATION_STATUSES = ['pending', 'verified', 'rejected']
const ACTIONS = { verify: 'verified', reject: 'rejected' }
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const EVENT_SLUG_PATTERN = /^[a-z0-9-]{1,60}$/

function mapDatabaseError(error) {
  if (error instanceof HttpError) return error
  console.error(
    `[admin-registrations] database error code=${error?.code ?? 'unknown'}`,
  )
  return new HttpError(
    503,
    'Registration management service is temporarily unavailable. Please try again shortly.',
  )
}

function parseIntParam(raw, { field, min, max, fallback }) {
  if (raw === undefined || raw === null || raw === '') return fallback
  const parsed = Number.parseInt(raw, 10)
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
    throw new HttpError(400, `Invalid ${field} parameter.`)
  }
  return parsed
}

function escapeLike(raw) {
  return raw.replace(/[\\%_]/g, (match) => `\\${match}`)
}

export function validateListFilters(rawFilters) {
  const filters = rawFilters ?? {}

  const status =
    filters.status === undefined || filters.status === ''
      ? null
      : String(filters.status).toLowerCase()
  if (status && !REGISTRATION_STATUSES.includes(status)) {
    throw new HttpError(400, 'Invalid status filter.')
  }

  const department =
    filters.department === undefined || filters.department === ''
      ? null
      : String(filters.department)
  if (department && !DEPARTMENTS.includes(department)) {
    throw new HttpError(400, 'Invalid department filter.')
  }

  const year =
    filters.year === undefined || filters.year === '' ? null : String(filters.year)
  if (year && !ACADEMIC_YEARS.includes(year)) {
    throw new HttpError(400, 'Invalid academic year filter.')
  }

  const eventSlug =
    filters.event === undefined || filters.event === '' ? null : String(filters.event)
  if (eventSlug && !EVENT_SLUG_PATTERN.test(eventSlug)) {
    throw new HttpError(400, 'Invalid event filter.')
  }

  const q =
    filters.q === undefined || filters.q === '' ? null : String(filters.q).trim()
  if (q && (q.length > 100 || /[\u0000-\u001f]/.test(q))) {
    throw new HttpError(400, 'Invalid search query.')
  }

  const page = parseIntParam(filters.page, {
    field: 'page', min: 1, max: 10_000, fallback: 1,
  })
  const pageSize = parseIntParam(filters.pageSize, {
    field: 'pageSize', min: 1, max: 100, fallback: 20,
  })

  return { status, department, year, eventSlug, q, page, pageSize }
}

export async function listRegistrations(filters = {}, { poolProvider = {} } = {}) {
  try {
    const validated = validateListFilters(filters)
    const queryFn = poolProvider.query ?? query

    const conditions = []
    const params = []

    const push = (value) => {
      params.push(value)
      return `$${params.length}`
    }

    if (validated.status) conditions.push(`r.status = ${push(validated.status)}`)
    if (validated.department) conditions.push(`s.department = ${push(validated.department)}`)
    if (validated.year) conditions.push(`s.academic_year = ${push(validated.year)}`)
    if (validated.eventSlug) {
      conditions.push(`EXISTS (
        SELECT 1
          FROM registration_events re_f
          JOIN events e_f ON e_f.id = re_f.event_id
         WHERE re_f.registration_id = r.id
           AND e_f.slug = ${push(validated.eventSlug)}
      )`)
    }
    if (validated.q) {
      const like = `%${escapeLike(validated.q)}%`
      const pattern = push(like)
      conditions.push(`(s.full_name ILIKE ${pattern} OR s.register_number ILIKE ${pattern})`)
    }

    const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

    const countResult = await queryFn(
      `SELECT COUNT(*)::int AS total
         FROM registrations r
         JOIN students s ON s.id = r.student_id
         ${whereSql}`,
      params,
    )

    const limit = push(validated.pageSize)
    const offset = push((validated.page - 1) * validated.pageSize)

    const rowsResult = await queryFn(
      `SELECT r.id,
              r.status,
              r.total_fee,
              r.created_at,
              s.full_name,
              s.register_number,
              s.department,
              s.academic_year,
              (SELECT string_agg(e_l.code, ', ' ORDER BY e_l.id)
                 FROM registration_events re_l
                 JOIN events e_l ON e_l.id = re_l.event_id
                WHERE re_l.registration_id = r.id) AS event_codes,
              (SELECT COUNT(*)::int
                 FROM registration_members m_l
                WHERE m_l.registration_id = r.id) AS member_count
         FROM registrations r
         JOIN students s ON s.id = r.student_id
         ${whereSql}
        ORDER BY r.created_at DESC, r.id DESC
        LIMIT ${limit} OFFSET ${offset}`,
      params,
    )

    return {
      page: validated.page,
      pageSize: validated.pageSize,
      totalCount: countResult.rows[0].total,
      registrations: rowsResult.rows.map((row) => ({
        registrationId: row.id,
        status: row.status,
        totalFee: row.total_fee,
        createdAt: row.created_at,
        student: {
          name: row.full_name,
          registerNumber: row.register_number,
          department: row.department,
          academicYear: row.academic_year,
        },
        events: row.event_codes ? row.event_codes.split(', ') : [],
        participantCount: row.member_count,
      })),
    }
  } catch (error) {
    throw mapDatabaseError(error)
  }
}

export async function getRegistrationDetail(registrationId, { poolProvider = {} } = {}) {
  try {
    if (!UUID_PATTERN.test(registrationId ?? '')) {
      throw new HttpError(400, 'Invalid registration id.')
    }
    const queryFn = poolProvider.query ?? query

    const headerResult = await queryFn(
      `SELECT r.id, r.status, r.total_fee, r.categories,
              r.verification_note, r.verified_at, r.created_at, r.updated_at,
              s.id AS student_id, s.full_name, s.register_number, s.department,
              s.academic_year, s.phone, s.college_email,
              a.username AS verified_by_username
         FROM registrations r
         JOIN students s ON s.id = r.student_id
         LEFT JOIN admin_users a ON a.id = r.verified_by
        WHERE r.id = $1`,
      [registrationId],
    )
    const header = headerResult.rows[0]
    if (!header) throw new HttpError(404, 'Registration not found.')

    const eventsResult = await queryFn(
      `SELECT e.id AS event_id, e.code, e.name, e.category, e.fee_label,
              re.participation_label, re.team_name, re.registration_status
         FROM registration_events re
         JOIN events e ON e.id = re.event_id
        WHERE re.registration_id = $1
        ORDER BY e.id`,
      [registrationId],
    )

    const membersResult = await queryFn(
      `SELECT m.event_id, m.role, m.full_name, m.register_number,
              m.department, m.academic_year, m.phone,
              m.in_game_name, m.game_uid
         FROM registration_members m
        WHERE m.registration_id = $1
        ORDER BY m.event_id, m.role DESC, m.id`,
      [registrationId],
    )

    const membersByEvent = new Map()
    for (const member of membersResult.rows) {
      const key = String(member.event_id)
      if (!membersByEvent.has(key)) membersByEvent.set(key, [])
      membersByEvent.get(key).push({
        role: member.role,
        fullName: member.full_name,
        registerNumber: member.register_number,
        department: member.department,
        academicYear: member.academic_year,
        phone: member.phone,
        inGameName: member.in_game_name,
        gameUid: member.game_uid,
      })
    }

    return {
      registrationId: header.id,
      status: header.status,
      totalFee: header.total_fee,
      categories: header.categories,
      createdAt: header.created_at,
      updatedAt: header.updated_at,
      verification: {
        note: header.verification_note,
        verifiedAt: header.verified_at,
        verifiedBy: header.verified_by_username,
      },
      student: {
        name: header.full_name,
        registerNumber: header.register_number,
        department: header.department,
        academicYear: header.academic_year,
        phone: header.phone,
        email: header.college_email,
      },
      events: eventsResult.rows.map((row) => ({
        code: row.code,
        name: row.name,
        category: row.category,
        feeLabel: row.fee_label,
        participationLabel: row.participation_label,
        teamName: row.team_name,
        status: row.registration_status,
        members: membersByEvent.get(String(row.event_id)) ?? [],
      })),
    }
  } catch (error) {
    throw mapDatabaseError(error)
  }
}

export async function setRegistrationStatus(
  { registrationId, action, note, admin, ip = null },
  { poolProvider = {} } = {},
) {
  try {
    if (!UUID_PATTERN.test(registrationId ?? '')) {
      throw new HttpError(400, 'Invalid registration id.')
    }
    if (!Object.prototype.hasOwnProperty.call(ACTIONS, action)) {
      throw new HttpError(400, "Invalid action: expected 'verify' or 'reject'.")
    }
    if (!admin?.id) {
      throw new HttpError(403, 'Forbidden: insufficient admin role.')
    }

    const normalizedNote =
      note === undefined || note === null || note === '' ? null : String(note).trim()
    if (normalizedNote && (normalizedNote.length > 500 || /[\u0000-\u001f]/.test(normalizedNote))) {
      throw new HttpError(400, 'Verification note must be 1-500 printable characters.')
    }

    const targetStatus = ACTIONS[action]
    const connect = poolProvider.connect ?? (() => getPool().connect())
    const client = await connect()

    try {
      await client.query('BEGIN')

      const locked = await client.query(
        `SELECT status FROM registrations WHERE id = $1 FOR UPDATE`,
        [registrationId],
      )
      if (locked.rows.length === 0) {
        throw new HttpError(404, 'Registration not found.')
      }
      if (locked.rows[0].status !== 'pending') {
        throw new HttpError(
          409,
          `Registration already ${locked.rows[0].status}; only pending registrations can be ${targetStatus}.`,
        )
      }

      const updated = await client.query(
        `UPDATE registrations
            SET status = $2,
                verification_note = $3,
                verified_by = $4,
                verified_at = now(),
                updated_at = now()
          WHERE id = $1 AND status = 'pending'
          RETURNING id, status, verified_at`,
        [registrationId, targetStatus, normalizedNote, admin.id],
      )
      if (updated.rows.length === 0) {
        throw new HttpError(409, 'Registration status changed concurrently.')
      }

      await client.query(
        `UPDATE registration_events
            SET registration_status = $2
          WHERE registration_id = $1`,
        [registrationId, targetStatus],
      )
      await client.query(
        `UPDATE registration_members
            SET registration_status = $2, updated_at = now()
          WHERE registration_id = $1`,
        [registrationId, targetStatus],
      )

      await writeAudit(client, {
        adminId: admin.id,
        action: `registration.${targetStatus}`,
        entityType: 'registration',
        entityId: registrationId,
        details: {
          previousStatus: 'pending',
          newStatus: targetStatus,
          note: normalizedNote,
        },
        ip,
      })

      await client.query('COMMIT')

      return {
        registrationId: updated.rows[0].id,
        status: updated.rows[0].status,
        verifiedAt: updated.rows[0].verified_at,
      }
    } catch (error) {
      try {
        await client.query('ROLLBACK')
      } catch {
        // connection already broken
      }
      throw error
    } finally {
      client.release()
    }
  } catch (error) {
    throw mapDatabaseError(error)
  }
}
