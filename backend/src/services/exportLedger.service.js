import { query } from '../db/pool.js'
import { HttpError } from '../utils/httpError.js'
import { writeAudit } from './audit.service.js'

/**
 * Export ledger / reconciliation service (Priority 1).
 *
 * Design: PostgreSQL is the source of truth. The `export_ledger` table records
 * which registration-related rows have been included in a generated Excel
 * workbook. Excel generation NEVER mutates registration data, so a failed or
 * interrupted generation cannot lose a registration; re-running the export
 * re-reads all current rows from the database and marks the ledger again.
 *
 * Duplicate prevention: (registration_id, entity_type, entity_id) is the table
 * primary key, so ON CONFLICT DO NOTHING guarantees a row is never counted
 * twice. Workbooks are regenerated from scratch each time, never appended to,
 * so concurrent registrations cannot interleave into a corrupted file.
 */

function mapDbError(error) {
  if (error instanceof HttpError) return error
  console.error(`[export-ledger] database error code=${error?.code ?? 'unknown'}`)
  return new HttpError(
    503,
    'Export ledger service is temporarily unavailable.',
  )
}

/** Mark every row belonging to a set of registrations as exported. */
export async function markRegistrationsExported({ registrationIds }, { queryFn = query } = {}) {
  try {
    if (!Array.isArray(registrationIds) || registrationIds.length === 0) {
      return { marked: 0 }
    }
    const marked = await queryFn(
      `INSERT INTO export_ledger (registration_id, entity_type, entity_id, exported_at)
       SELECT r.id, 'registration', r.id::text, now()
         FROM registrations r
        WHERE r.id = ANY($1::uuid[])
       ON CONFLICT (registration_id, entity_type, entity_id) DO NOTHING`,
      [registrationIds],
    )
    const events = await queryFn(
      `INSERT INTO export_ledger (registration_id, entity_type, entity_id, exported_at)
       SELECT re.registration_id, 'event', re.event_id::text, now()
         FROM registration_events re
        WHERE re.registration_id = ANY($1::uuid[])
       ON CONFLICT (registration_id, entity_type, entity_id) DO NOTHING`,
      [registrationIds],
    )
    const members = await queryFn(
      `INSERT INTO export_ledger (registration_id, entity_type, entity_id, exported_at)
       SELECT m.registration_id, 'member', m.id::text, now()
         FROM registration_members m
        WHERE m.registration_id = ANY($1::uuid[])
       ON CONFLICT (registration_id, entity_type, entity_id) DO NOTHING`,
      [registrationIds],
    )
    return {
      marked:
        marked.rowCount + events.rowCount + members.rowCount,
    }
  } catch (error) {
    throw mapDbError(error)
  }
}

/** Count of registrations never yet reflected in any export workbook. */
export async function countPendingExportRegistrations({ queryFn = query } = {}) {
  try {
    const result = await queryFn(
      `SELECT COUNT(*)::int AS pending
         FROM registrations r
        WHERE NOT EXISTS (
          SELECT 1 FROM export_ledger l
           WHERE l.registration_id = r.id AND l.entity_type = 'registration'
        )`,
    )
    return result.rows[0].pending
  } catch (error) {
    throw mapDbError(error)
  }
}

/** Full reconciliation: re-export every registration not yet in the ledger. */
export async function reconcilePendingRegistrations(
  { admin, ip = null, force = false },
  { queryFn = query, connectFn = null } = {},
) {
  try {
    if (!admin?.id) {
      throw new HttpError(403, 'Admin authentication required.')
    }

    const pendingResult = await queryFn(
      `SELECT r.id
         FROM registrations r
        ${
          force
            ? ''
            : `WHERE NOT EXISTS (
                 SELECT 1 FROM export_ledger l
                  WHERE l.registration_id = r.id AND l.entity_type = 'registration'
               )`
        }
        ORDER BY r.created_at ASC`,
    )
    const pendingIds = pendingResult.rows.map((row) => row.id)

    // Mark within one transaction so the workbook and ledger stay consistent.
    const connect = connectFn ?? (async () => (await import('../db/pool.js')).getPool().connect())
    const client = await connect()
    try {
      await client.query('BEGIN')
      if (pendingIds.length > 0) {
        await client.query(
          `INSERT INTO export_ledger (registration_id, entity_type, entity_id, exported_at)
           SELECT x.rid, x.etype, x.eid, now()
             FROM (VALUES ${
               pendingIds.flatMap((rid) => [
                 `('${rid}'::uuid, 'registration', '${rid}'::text)`,
               ]).join(', ')
             }) AS x(rid, etype, eid)
           ON CONFLICT (registration_id, entity_type, entity_id) DO NOTHING`,
        )
        await client.query(
          `INSERT INTO export_ledger (registration_id, entity_type, entity_id, exported_at)
           SELECT re.registration_id, 'event', re.event_id::text, now()
             FROM registration_events re
            WHERE re.registration_id = ANY($1::uuid[])
           ON CONFLICT (registration_id, entity_type, entity_id) DO NOTHING`,
          [pendingIds],
        )
        await client.query(
          `INSERT INTO export_ledger (registration_id, entity_type, entity_id, exported_at)
           SELECT m.registration_id, 'member', m.id::text, now()
             FROM registration_members m
            WHERE m.registration_id = ANY($1::uuid[])
           ON CONFLICT (registration_id, entity_type, entity_id) DO NOTHING`,
          [pendingIds],
        )
      }
      await writeAudit(client, {
        adminId: admin.id,
        action: 'registrations.export_reconciled',
        entityType: 'export',
        entityId: null,
        details: {
          reconciledCount: pendingIds.length,
          force: Boolean(force),
        },
        ip,
      })
      await client.query('COMMIT')
    } catch (error) {
      try { await client.query('ROLLBACK') } catch { /* ignore */ }
      throw error
    } finally {
      client.release()
    }

    return { reconciledCount: pendingIds.length, registrationIds: pendingIds }
  } catch (error) {
    throw mapDbError(error)
  }
}
