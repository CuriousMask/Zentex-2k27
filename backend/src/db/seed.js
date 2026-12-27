import '../config/env.js'
import { EVENTS_CATALOG, EVENTS_CATALOG_SIZE } from '../data/eventsCatalog.js'
import { closePool, isDatabaseConfigured, query } from './pool.js'

/**
 * Idempotent event catalog seed: upserts the 8 official events by slug so
 * configuration stays centrally managed in src/data/eventsCatalog.js.
 */
export async function seedEvents() {
  for (const event of EVENTS_CATALOG) {
    await query(
      `
      INSERT INTO events (
        code, slug, name, category,
        fee_amount, fee_unit, fee_label,
        participation_type, participation_label,
        min_members, max_members, has_team_name,
        duration, venue,
        eligible_departments, eligible_years, eligible_years_by_department
      )
      VALUES (
        $1, $2, $3, $4,
        $5, $6, $7,
        $8, $9,
        $10, $11, $12,
        $13, $14,
        $15::jsonb, $16::jsonb, $17::jsonb
      )
      ON CONFLICT (slug) DO UPDATE SET
        code = EXCLUDED.code,
        name = EXCLUDED.name,
        category = EXCLUDED.category,
        fee_amount = EXCLUDED.fee_amount,
        fee_unit = EXCLUDED.fee_unit,
        fee_label = EXCLUDED.fee_label,
        participation_type = EXCLUDED.participation_type,
        participation_label = EXCLUDED.participation_label,
        min_members = EXCLUDED.min_members,
        max_members = EXCLUDED.max_members,
        has_team_name = EXCLUDED.has_team_name,
        duration = EXCLUDED.duration,
        venue = EXCLUDED.venue,
        eligible_departments = EXCLUDED.eligible_departments,
        eligible_years = EXCLUDED.eligible_years,
        eligible_years_by_department = EXCLUDED.eligible_years_by_department,
        updated_at = now()
      `,
      [
        event.code,
        event.slug,
        event.name,
        event.category,
        event.feeAmount,
        event.feeUnit,
        event.feeLabel,
        event.participationType,
        event.participationLabel,
        event.minMembers,
        event.maxMembers,
        event.hasTeamName,
        event.duration,
        event.venue,
        JSON.stringify(event.eligibleDepartments),
        JSON.stringify(event.eligibleYears),
        JSON.stringify(event.eligibleYearsByDepartment),
      ],
    )
  }

  const { rows } = await query('SELECT COUNT(*)::int AS count FROM events')
  return { upserted: EVENTS_CATALOG_SIZE, eventsInTable: rows[0].count }
}

async function main() {
  if (!isDatabaseConfigured()) {
    console.error(
      '[seed] error: DATABASE_URL is not configured. Set your Neon connection string in backend/.env first.',
    )
    process.exitCode = 1
    return
  }

  try {
    const result = await seedEvents()
    console.log(
      `[seed] done: upserted ${result.upserted} events, events table now holds ${result.eventsInTable} rows`,
    )
    if (result.eventsInTable !== EVENTS_CATALOG_SIZE) {
      console.error(
        `[seed] warning: expected ${EVENTS_CATALOG_SIZE} rows in events table`,
      )
      process.exitCode = 1
    }
  } catch (error) {
    console.error(`[seed] error: ${error.message}`)
    process.exitCode = 1
  } finally {
    await closePool()
  }
}

if (process.argv[1]) {
  const { fileURLToPath } = await import('node:url')
  const path = await import('node:path')
  if (
    path.resolve(process.argv[1]) ===
    path.resolve(fileURLToPath(import.meta.url))
  ) {
    await main()
  }
}
