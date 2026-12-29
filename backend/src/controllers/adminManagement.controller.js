import {
  listAdmins,
  createAdmin,
  updateAdminActive,
  updateAdminRole,
} from '../services/adminManagement.service.js'

function clientIp(req) {
  return req.ip ?? req.socket?.remoteAddress ?? null
}

/** GET /api/zentex-2k27/admin/admins */
export async function listAdminsController(_req, res, next) {
  try {
    const admins = await listAdmins()
    res.status(200).json({ status: 'ok', count: admins.length, admins })
  } catch (error) {
    next(error)
  }
}

/** POST /api/zentex-2k27/admin/admins */
export async function createAdminController(req, res, next) {
  try {
    const created = await createAdmin({
      username: req.body?.username,
      email: req.body?.email,
      password: req.body?.password,
      role: req.body?.role ?? 'admin',
      actor: req.admin,
    })
    res.status(201).json({ status: 'ok', admin: created })
  } catch (error) {
    next(error)
  }
}

/** PATCH /api/zentex-2k27/admin/admins/:id/status */
export async function updateAdminStatusController(req, res, next) {
  try {
    const updated = await updateAdminActive({
      targetId: Number(req.params.id),
      isActive: req.body?.isActive,
      actor: req.admin,
      ip: clientIp(req),
    })
    res.status(200).json({ status: 'ok', admin: updated })
  } catch (error) {
    next(error)
  }
}

/** PATCH /api/zentex-2k27/admin/admins/:id/role */
export async function updateAdminRoleController(req, res, next) {
  try {
    const updated = await updateAdminRole({
      targetId: Number(req.params.id),
      role: req.body?.role,
      actor: req.admin,
      ip: clientIp(req),
    })
    res.status(200).json({ status: 'ok', admin: updated })
  } catch (error) {
    next(error)
  }
}
