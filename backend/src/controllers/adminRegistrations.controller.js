import {
  getRegistrationDetail,
  listRegistrations,
  setRegistrationStatus,
} from '../services/adminRegistrations.service.js'

function clientIp(req) {
  return req.ip ?? req.socket?.remoteAddress ?? null
}

/** GET /api/zentex-2k27/admin/registrations */
export async function adminListRegistrationsController(req, res, next) {
  try {
    const result = await listRegistrations(req.query)
    res.status(200).json({ status: 'ok', ...result })
  } catch (error) {
    next(error)
  }
}

/** GET /api/zentex-2k27/admin/registrations/:id */
export async function adminRegistrationDetailController(req, res, next) {
  try {
    const detail = await getRegistrationDetail(req.params.id)
    res.status(200).json({ status: 'ok', registration: detail })
  } catch (error) {
    next(error)
  }
}

/** PATCH /api/zentex-2k27/admin/registrations/:id/status */
export async function adminRegistrationStatusController(req, res, next) {
  try {
    const result = await setRegistrationStatus({
      registrationId: req.params.id,
      action: req.body?.action,
      note: req.body?.note,
      admin: req.admin,
      ip: clientIp(req),
    })
    res.status(200).json({ status: 'ok', ...result })
  } catch (error) {
    next(error)
  }
}
