/**
 * Shared audit-log writer. Always receives an active transaction client so
 * the audit record commits (or rolls back) together with the admin action.
 * Details must never contain passwords, tokens or hashes.
 */
export async function writeAudit(
  client,
  { adminId, action, entityType = 'admin', entityId = null, details = {}, ip = null },
) {
  await client.query(
    `INSERT INTO admin_audit_logs (admin_id, action, entity_type, entity_id, details, ip_address)
     VALUES ($1, $2, $3, $4, $5::jsonb, $6)`,
    [adminId, action, entityType, entityId, JSON.stringify(details ?? {}), ip],
  )
}
