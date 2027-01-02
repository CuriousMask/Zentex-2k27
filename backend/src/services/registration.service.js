import { getPool, query } from '../db/pool.js'
import { HttpError } from '../utils/httpError.js'
import { validateRegistrationPayload } from '../validation/registrationValidation.js'

/**
 * Registration service.
 * - Event configuration is read from the events table (single source of truth).
 * - Writes run in a single transaction: student upsert, registration,
 *   registration_events and registration_members rows commit atomically.
 * - Active-duplicate prevention relies on partial unique indexes
 *   (pending/verified rows only), so rejected history is retained while a
 *   fresh attempt is allowed.
 */

const DUPLICATE_CONSTRAINT_MESSAGES = {
  registration_events_active_leader_uidx:
    'Duplicate active registration: this student already has a pending or verified registration for one of the selected events.',
  registration_members_active_register_uidx:
    'Duplicate active registration: a register number in this submission already has a pending or verified registration for one of the selected events.',
  registration_members_active_uid_uidx:
    'Duplicate team entry: one of the player UIDs is already part of an active Campus Clash team.',
  registration_members_uid_within_team_uidx:
    'Invalid team: duplicate player UID within the same team.',
  registration_members_unique_within_event:
    'Invalid team: a register number appears more than once for the same event.',
  events_slug_key: 'Duplicate event configuration detected.',
}

function mapDatabaseError(error) {
  if (error instanceof HttpError) return error
  if (error?.code === '23505') {
    const message =
      DUPLICATE_CONSTRAINT_MESSAGES[error?.constraint] ??
      'Duplicate active registration for one of the selected events.'
    return new HttpError(409, message)
  }
  console.error(`[registration-service] database error code=${error?.code ?? 'unknown'}`)
  return new HttpError(503, 'Registration service is temporarily unavailable. Please try again shortly.')
}

function rowToEvent(row) {
  return {
    id: row.id,
    code: row.code,
    slug: row.slug,
    name: row.name,
    category: row.category,
    feeAmount: row.fee_amount,
    feeUnit: row.fee_unit,
    feeLabel: row.fee_label,
    participationType: row.participation_type,
    participationLabel: row.participation_label,
    minMembers: row.min_members,
    maxMembers: row.max_members,
    hasTeamName: row.has_team_name,
    duration: row.duration,
    venue: row.venue,
    eligibleDepartments: row.eligible_departments ?? [],
    eligibleYears: row.eligible_years ?? [],
    eligibleYearsByDepartment: row.eligible_years_by_department ?? {},
  }
}

export async function loadEventsByCode(poolProvider = {}) {
  const queryFn = poolProvider.query ?? query
  const result = await queryFn('SELECT * FROM events ORDER BY id')
  const map = new Map()
  for (const row of result.rows) map.set(row.code, rowToEvent(row))
  return map
}

export async function listEvents(poolProvider = {}) {
  const queryFn = poolProvider.query ?? query
  const result = await queryFn('SELECT * FROM events ORDER BY id')
  return result.rows.map(rowToEvent)
}

function mapValidationError(errors) {
  const error = new HttpError(400, 'Registration validation failed. Correct the highlighted fields and resubmit.')
  error.errors = errors
  return error
}

async function insertTeamRows(client, registrationId, request, student) {
  const { event, team } = request

  await client.query(
    `INSERT INTO registration_members
       (registration_id, event_id, role, full_name, register_number, department,
        academic_year, phone, registration_status)
     VALUES ($1, $2, 'leader', $3, $4, $5, $6, $7, 'pending')`,
    [
      registrationId,
      event.id,
      student.name,
      student.regno,
      student.department,
      student.academicYear,
      student.phone,
    ],
  )

  if (!team) return

  if (event.participationType === 'squad') {
    for (const player of team.players) {
      await client.query(
        `INSERT INTO registration_members
           (registration_id, event_id, role, full_name, register_number,
            in_game_name, game_uid, registration_status)
         VALUES ($1, $2, 'player', $3, NULL, $4, $5, 'pending')`,
        [registrationId, event.id, player.name, player.inGameName, player.uid],
      )
    }
    return
  }

  for (const member of team.members) {
    await client.query(
      `INSERT INTO registration_members
         (registration_id, event_id, role, full_name, register_number, department,
          academic_year, phone, registration_status)
       VALUES ($1, $2, 'member', $3, $4, $5, $6, $7, 'pending')`,
      [
        registrationId,
        event.id,
        member.name,
        member.regno,
        member.department,
        member.academicYear,
        member.phone,
      ],
    )
  }
}

export async function createRegistration(payload, { poolProvider = {} } = {}) {
  try {
    const eventsByCode = await loadEventsByCode(poolProvider)

    const { valid, errors, normalized } = validateRegistrationPayload(payload, eventsByCode)
    if (!valid) throw mapValidationError(errors)

    const connect = poolProvider.connect ?? (() => getPool().connect())
    const client = await connect()
    try {
      await client.query('BEGIN')

    const studentResult = await client.query(
      `INSERT INTO students
         (full_name, register_number, department, section, academic_year, phone, college_email)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (register_number) DO UPDATE SET
         full_name = EXCLUDED.full_name,
         department = EXCLUDED.department,
         section = EXCLUDED.section,
         academic_year = EXCLUDED.academic_year,
         phone = EXCLUDED.phone,
         college_email = EXCLUDED.college_email,
         updated_at = now()
       RETURNING id`,
      [
        normalized.student.name,
        normalized.student.regno,
        normalized.student.department,
        normalized.student.section ?? null,
        normalized.student.academicYear,
        normalized.student.phone,
        normalized.student.email,
      ],
    )
    const studentId = studentResult.rows[0].id

    const registrationResult = await client.query(
      `INSERT INTO registrations (student_id, status, categories, total_fee)
       VALUES ($1, 'pending', $2::jsonb, $3)
       RETURNING id`,
      [studentId, JSON.stringify(normalized.categories), normalized.totalFee],
    )
    const registrationId = registrationResult.rows[0].id

    for (const request of normalized.requests) {
      const { event } = request
      await client.query(
        `INSERT INTO registration_events
           (registration_id, event_id, leader_register_number, fee_amount,
            fee_label, participation_label, team_name, registration_status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending')`,
        [
          registrationId,
          event.id,
          normalized.student.regno,
          event.feeAmount,
          event.feeLabel,
          event.participationLabel,
          request.team?.teamName ?? null,
        ],
      )

      await insertTeamRows(client, registrationId, request, normalized.student)
    }

    await client.query('COMMIT')

    // Only registration id + verification status are returned, exactly once
    // the transaction has committed.
    return { registrationId, status: 'pending' }
    } catch (error) {
      try {
        await client.query('ROLLBACK')
      } catch {
        // Connection already broken; nothing further to unwind.
      }
      throw mapDatabaseError(error)
    } finally {
      client.release?.()
    }
  } catch (error) {
    // Sanitize every remaining failure path (catalog load, connect, etc.).
    throw mapDatabaseError(error)
  }
}

export async function getRegistrationById(registrationId, poolProvider = {}) {
  const queryFn = poolProvider.query ?? query
  try {
    const registrationResult = await queryFn(
    `SELECT r.id, r.status, r.total_fee, r.created_at
       FROM registrations r
      WHERE r.id = $1`,
    [registrationId],
  )
  const registration = registrationResult.rows[0]
  if (!registration) {
    throw new HttpError(404, 'Registration not found.')
  }

  const eventsResult = await queryFn(
    `SELECT e.name, e.fee_label
       FROM registration_events re
       JOIN events e ON e.id = re.event_id
      WHERE re.registration_id = $1
      ORDER BY e.id`,
    [registrationId],
  )

  return {
    registrationId: registration.id,
    status: registration.status,
    events: eventsResult.rows.map((row) => ({ name: row.name, feeLabel: row.fee_label })),
    totalFee: registration.total_fee,
    createdAt: registration.created_at,
  }
  } catch (error) {
    throw mapDatabaseError(error)
  }
}
