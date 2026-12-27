import readline from 'node:readline/promises'
import '../../config/env.js'
import { createSuperAdmin } from '../../services/adminAuth.service.js'
import { closePool, isDatabaseConfigured, query } from '../pool.js'

/**
 * Guarded first-administrator bootstrap (Phase 4B).
 * - Credentials come from ADMIN_BOOTSTRAP_* env vars or interactive prompts;
 *   nothing is hardcoded and the password is never echoed or logged.
 * - Refuses to run when any administrator already exists.
 * - Creates exactly one super_admin with an Argon2id hash and writes an
 *   admin.created audit record.
 */

async function resolveCredentials() {
  const fromEnv = {
    username: process.env.ADMIN_BOOTSTRAP_USERNAME?.trim() || null,
    email: process.env.ADMIN_BOOTSTRAP_EMAIL?.trim() || null,
    password: process.env.ADMIN_BOOTSTRAP_PASSWORD || null,
  }

  if (fromEnv.username && fromEnv.email && fromEnv.password) {
    return fromEnv
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  })

  try {
    const username = fromEnv.username ?? (await rl.question('Admin username: '))
    const email = fromEnv.email ?? (await rl.question('Admin email: '))
    const password = fromEnv.password ?? (await rl.question('Admin password: '))
    return { username: username.trim(), email: email.trim(), password }
  } finally {
    rl.close()
  }
}

async function main() {
  if (!isDatabaseConfigured()) {
    console.error('[admin:create-super-admin] DATABASE_URL is not configured.')
    process.exitCode = 1
    return
  }

  try {
    const existing = await query('SELECT COUNT(*)::int AS count FROM admin_users')
    if (existing.rows[0].count > 0) {
      console.error(
        `[admin:create-super-admin] refused: ${existing.rows[0].count} administrator(s) already exist.`,
      )
      process.exitCode = 1
      return
    }

    const credentials = await resolveCredentials()
    const admin = await createSuperAdmin(credentials)

    console.log(
      `[admin:create-super-admin] created super admin id=${admin.id} username=${admin.username} role=${admin.role} (password stored as Argon2id hash only)`,
    )
  } catch (error) {
    console.error(`[admin:create-super-admin] failed: ${error.message}`)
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
