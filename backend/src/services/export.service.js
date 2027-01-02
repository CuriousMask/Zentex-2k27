import ExcelJS from 'exceljs'
import { getPool, query } from '../db/pool.js'
import { HttpError } from '../utils/httpError.js'
import { writeAudit } from './audit.service.js'
import { markRegistrationsExported } from './exportLedger.service.js'
import { ACADEMIC_YEARS, DEPARTMENTS } from '../data/referenceLists.js'

/**
 * Excel export service (Phase 5).
 *
 * Security notes:
 * - Every cell value is passed through sanitizeCell() which prepends a single
 *   quote to any string beginning with =, +, -, or @ to neutralise spreadsheet
 *   formula injection.
 * - No auth material (hashes, tokens, session data) is ever queried or written.
 * - Only super_admin and admin may export (enforced in the route layer).
 * - Exports are recorded in admin_audit_logs within the same DB connection.
 */

const MAX_EXPORT_ROWS = 5_000
const EVENT_SLUG_PATTERN = /^[a-z0-9-]{1,60}$/
const REGISTRATION_STATUSES = ['pending', 'verified', 'rejected']

/**
 * Neutralise spreadsheet formula injection: prefix any value that starts with
 * a formula trigger character with a literal apostrophe, which most spreadsheet
 * applications treat as a text prefix, not part of the displayed value.
 */
function sanitizeCell(value) {
  if (value === null || value === undefined) return ''
  const str = String(value)
  if (/^[=+\-@|]/.test(str)) return `'${str}`
  return str
}

function formatDate(date) {
  if (!date) return ''
  return new Date(date).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    hour12: true,
  })
}

function validateExportFilters(rawFilters) {
  const filters = rawFilters ?? {}

  const status = !filters.status ? null : String(filters.status).toLowerCase()
  if (status && !REGISTRATION_STATUSES.includes(status)) {
    throw new HttpError(400, 'Invalid status filter.')
  }

  const department = !filters.department ? null : String(filters.department)
  if (department && !DEPARTMENTS.includes(department)) {
    throw new HttpError(400, 'Invalid department filter.')
  }

  const year = !filters.year ? null : String(filters.year)
  if (year && !ACADEMIC_YEARS.includes(year)) {
    throw new HttpError(400, 'Invalid academic year filter.')
  }

  const eventSlug = !filters.event ? null : String(filters.event)
  if (eventSlug && !EVENT_SLUG_PATTERN.test(eventSlug)) {
    throw new HttpError(400, 'Invalid event filter.')
  }

  const q = !filters.q ? null : String(filters.q).trim()
  if (q && (q.length > 100 || /[\u0000-\u001f]/.test(q))) {
    throw new HttpError(400, 'Invalid search query.')
  }

  return { status, department, year, eventSlug, q }
}

function escapeLike(raw) {
  return raw.replace(/[\\%_]/g, (m) => `\\${m}`)
}

async function fetchExportRows(filters, queryFn) {
  const conditions = []
  const params = []
  const push = (v) => { params.push(v); return `$${params.length}` }

  if (filters.status) conditions.push(`r.status = ${push(filters.status)}`)
  if (filters.department) conditions.push(`s.department = ${push(filters.department)}`)
  if (filters.year) conditions.push(`s.academic_year = ${push(filters.year)}`)
  if (filters.eventSlug) {
    conditions.push(`EXISTS (
      SELECT 1 FROM registration_events re_f
      JOIN events e_f ON e_f.id = re_f.event_id
      WHERE re_f.registration_id = r.id AND e_f.slug = ${push(filters.eventSlug)}
    )`)
  }
  if (filters.q) {
    const like = `%${escapeLike(filters.q)}%`
    const p = push(like)
    conditions.push(`(s.full_name ILIKE ${p} OR s.register_number ILIKE ${p})`)
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

  const countResult = await queryFn(
    `SELECT COUNT(*)::int AS total FROM registrations r JOIN students s ON s.id = r.student_id ${where}`,
    params,
  )
  const total = countResult.rows[0].total
  if (total > MAX_EXPORT_ROWS) {
    throw new HttpError(
      400,
      `Export exceeds the ${MAX_EXPORT_ROWS.toLocaleString()} row limit. Apply filters to narrow the export.`,
    )
  }

  // Header rows
  const registrations = await queryFn(
    `SELECT r.id, r.status, r.total_fee, r.created_at,
            r.verification_note, r.verified_at,
            s.full_name, s.register_number, s.college_email, s.phone,
            s.department, s.section, s.academic_year,
            a.username AS verified_by,
            (SELECT string_agg(e_l.code, ', ' ORDER BY e_l.id)
               FROM registration_events re_l
               JOIN events e_l ON e_l.id = re_l.event_id
              WHERE re_l.registration_id = r.id) AS event_codes,
            (SELECT SUM(re_s.fee_amount) FROM registration_events re_s
              WHERE re_s.registration_id = r.id) AS calculated_fee
       FROM registrations r
       JOIN students s ON s.id = r.student_id
       LEFT JOIN admin_users a ON a.id = r.verified_by
       ${where}
      ORDER BY r.created_at DESC
      LIMIT ${MAX_EXPORT_ROWS}`,
    params,
  )

  // Events per registration
  const regIds = registrations.rows.map((row) => row.id)
  if (regIds.length === 0) return { registrations: [], eventRows: [], memberRows: [], total }

  const eventRows = await queryFn(
    `SELECT re.registration_id, e.code, e.name, e.fee_label, re.team_name
       FROM registration_events re
       JOIN events e ON e.id = re.event_id
      WHERE re.registration_id = ANY($1::uuid[])
      ORDER BY re.registration_id, e.id`,
    [regIds],
  )

  const memberRows = await queryFn(
    `SELECT m.registration_id, m.event_id, m.role, m.full_name,
            m.register_number, m.in_game_name, m.game_uid,
            e.code AS event_code
       FROM registration_members m
       JOIN events e ON e.id = m.event_id
      WHERE m.registration_id = ANY($1::uuid[])
      ORDER BY m.registration_id, e.id, m.role DESC, m.id`,
    [regIds],
  )

  return {
    registrations: registrations.rows,
    eventRows: eventRows.rows,
    memberRows: memberRows.rows,
    total,
  }
}

function buildWorkbook({ registrations, eventRows, memberRows }) {
  const wb = new ExcelJS.Workbook()
  wb.creator = 'ZENTEX 2K27 Admin'
  wb.created = new Date()

  // ── Sheet 1: Registrations Overview ──────────────────────────────────────
  const regSheet = wb.addWorksheet('Registrations', {
    views: [{ state: 'frozen', ySplit: 1 }],
  })

  regSheet.columns = [
    { header: 'Registration ID', key: 'id', width: 38 },
    { header: 'Student Name', key: 'full_name', width: 25 },
    { header: 'Register Number', key: 'register_number', width: 18 },
    { header: 'Email', key: 'college_email', width: 32 },
    { header: 'Phone', key: 'phone', width: 14 },
    { header: 'Department', key: 'department', width: 42 },
    { header: 'Section', key: 'section', width: 12 },
    { header: 'Academic Year', key: 'academic_year', width: 15 },
    { header: 'Registration Date', key: 'created_at', width: 22 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Events', key: 'event_codes', width: 50 },
    { header: 'Total Fee (₹)', key: 'total_fee', width: 14 },
    { header: 'Verified By', key: 'verified_by', width: 18 },
    { header: 'Verified At', key: 'verified_at', width: 22 },
    { header: 'Verification Note', key: 'verification_note', width: 40 },
  ]

  // Bold header row
  const headerRow = regSheet.getRow(1)
  headerRow.font = { bold: true }
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF240C1A' },
  }
  headerRow.font = { bold: true, color: { argb: 'FFF1ECF8' } }

  for (const reg of registrations) {
    regSheet.addRow({
      id: sanitizeCell(reg.id),
      full_name: sanitizeCell(reg.full_name),
      register_number: sanitizeCell(reg.register_number),
      college_email: sanitizeCell(reg.college_email),
      phone: sanitizeCell(reg.phone),
      department: sanitizeCell(reg.department),
      section: sanitizeCell(reg.section ?? ''),
      academic_year: sanitizeCell(reg.academic_year),
      created_at: sanitizeCell(formatDate(reg.created_at)),
      status: sanitizeCell(reg.status),
      event_codes: sanitizeCell(reg.event_codes ?? ''),
      total_fee: typeof reg.total_fee === 'number' ? reg.total_fee : Number(reg.calculated_fee ?? 0),
      verified_by: sanitizeCell(reg.verified_by ?? ''),
      verified_at: sanitizeCell(formatDate(reg.verified_at)),
      verification_note: sanitizeCell(reg.verification_note ?? ''),
    })
  }

  // ── Sheet 2: Team & Player Details ───────────────────────────────────────
  const teamSheet = wb.addWorksheet('Team Details', {
    views: [{ state: 'frozen', ySplit: 1 }],
  })

  teamSheet.columns = [
    { header: 'Registration ID', key: 'registration_id', width: 38 },
    { header: 'Event', key: 'event_code', width: 22 },
    { header: 'Team Name', key: 'team_name', width: 24 },
    { header: 'Role', key: 'role', width: 10 },
    { header: 'Full Name', key: 'full_name', width: 25 },
    { header: 'Register Number', key: 'register_number', width: 18 },
    { header: 'In-Game Name (IGN)', key: 'in_game_name', width: 24 },
    { header: 'UID', key: 'game_uid', width: 20 },
  ]

  const teamHeaderRow = teamSheet.getRow(1)
  teamHeaderRow.font = { bold: true, color: { argb: 'FFF1ECF8' } }
  teamHeaderRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF240C1A' },
  }

  // Build team-name lookup: { registrationId-eventCode -> teamName }
  const teamNameMap = new Map()
  for (const ev of eventRows) {
    teamNameMap.set(`${ev.registration_id}|${ev.code}`, ev.team_name ?? '')
  }

  for (const m of memberRows) {
    const teamName = teamNameMap.get(`${m.registration_id}|${m.event_code}`) ?? ''
    teamSheet.addRow({
      registration_id: sanitizeCell(m.registration_id),
      event_code: sanitizeCell(m.event_code),
      team_name: sanitizeCell(teamName),
      role: sanitizeCell(m.role),
      full_name: sanitizeCell(m.full_name ?? ''),
      register_number: sanitizeCell(m.register_number ?? ''),
      in_game_name: sanitizeCell(m.in_game_name ?? ''),
      game_uid: sanitizeCell(m.game_uid ?? ''),
    })
  }

  return wb
}

export async function exportRegistrationsToExcel(
  { filters = {}, admin, ip = null },
  { queryFn = query } = {},
) {
  if (!admin?.id) {
    throw new HttpError(403, 'Admin authentication required.')
  }

  const validated = validateExportFilters(filters)
  const { registrations, eventRows, memberRows, total } = await fetchExportRows(validated, queryFn)

  const wb = buildWorkbook({ registrations, eventRows, memberRows })
  const buffer = await wb.xlsx.writeBuffer()

  // Reliability: the workbook bytes are fully materialised BEFORE the ledger is
  // marked, so a generation failure leaves the ledger untouched and the rows
  // simply remain pending for the next export / reconciliation run.
  const exportedIds = registrations.map((row) => row.id)
  let marked = 0
  try {
    const ledgerResult = await markRegistrationsExported({ registrationIds: exportedIds })
    marked = ledgerResult.marked
  } catch (ledgerError) {
    console.error('[export] ledger mark failed (workbook still delivered):', ledgerError.message)
  }

  // Record the export in admin_audit_logs.
  try {
    const pool = (await import('../db/pool.js')).getPool()
    const client = await pool.connect()
    try {
      await client.query('BEGIN')
      await writeAudit(client, {
        adminId: admin.id,
        action: 'registrations.exported',
        entityType: 'export',
        entityId: null,
        details: {
          rowCount: registrations.length,
          total,
          filters: {
            status: validated.status,
            department: validated.department,
            year: validated.year,
            eventSlug: validated.eventSlug,
            hasSearch: Boolean(validated.q),
          },
        },
        ip,
      })
      await client.query('COMMIT')
    } catch (auditErr) {
      await client.query('ROLLBACK')
      console.error('[export] audit write failed (non-fatal):', auditErr.message)
    } finally {
      client.release()
    }
  } catch (poolErr) {
    console.error('[export] could not acquire pool client for audit:', poolErr.message)
  }

  return { buffer, rowCount: registrations.length, ledgerMarked: marked }
}
