import { exportRegistrationsToExcel } from '../services/export.service.js'
import {
  countPendingExportRegistrations,
  reconcilePendingRegistrations,
} from '../services/exportLedger.service.js'

function clientIp(req) {
  return req.ip ?? req.socket?.remoteAddress ?? null
}

function buildFilename() {
  const now = new Date()
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, '')
  return `zentex_registrations_${datePart}.xlsx`
}

/** GET /api/zentex-2k27/admin/export/registrations */
export async function exportRegistrationsController(req, res, next) {
  try {
    const filters = {
      status: req.query.status,
      event: req.query.event,
      department: req.query.department,
      year: req.query.year,
      q: req.query.q,
    }

    const { buffer, rowCount } = await exportRegistrationsToExcel({
      filters,
      admin: req.admin,
      ip: clientIp(req),
    })

    const filename = buildFilename()

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
    res.setHeader('X-Export-Row-Count', String(rowCount))
    res.setHeader('Cache-Control', 'no-store')
    res.status(200).send(Buffer.from(buffer))
  } catch (error) {
    next(error)
  }
}

/** GET /api/zentex-2k27/admin/export/pending-count */
export async function exportPendingCountController(_req, res, next) {
  try {
    const pending = await countPendingExportRegistrations()
    res.status(200).json({ status: 'ok', pending })
  } catch (error) {
    next(error)
  }
}

/**
 * POST /api/zentex-2k27/admin/export/reconcile
 * Body: { force?: boolean } — reconcile all registrations not yet reflected in
 * the export ledger, or all registrations when force=true.
 */
export async function exportReconcileController(req, res, next) {
  try {
    const result = await reconcilePendingRegistrations({
      admin: req.admin,
      ip: clientIp(req),
      force: req.body?.force === true,
    })
    res.status(200).json({ status: 'ok', reconciledCount: result.reconciledCount })
  } catch (error) {
    next(error)
  }
}
