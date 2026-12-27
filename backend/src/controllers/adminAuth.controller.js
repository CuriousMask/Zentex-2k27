import {
  getAdminProfile,
  loginAdmin,
  logoutAdmin,
  refreshAdminSession,
} from '../services/adminAuth.service.js'
import { parseCookies } from '../utils/cookies.js'

const REFRESH_COOKIE_NAME = 'zentex_admin_refresh'
const COOKIE_PATH = '/api/zentex-2k27/admin/auth'

function refreshCookieOptions(maxAgeMs) {
  const sameSite = (process.env.ADMIN_REFRESH_COOKIE_SAME_SITE ?? 'lax').toLowerCase()
  const secure = (process.env.ADMIN_REFRESH_COOKIE_SECURE ?? 'false') === 'true'
  return {
    httpOnly: true,
    secure,
    sameSite: ['strict', 'lax', 'none'].includes(sameSite) ? sameSite : 'lax',
    path: COOKIE_PATH,
    maxAge: maxAgeMs,
  }
}

function refreshDaysMs() {
  const parsed = Number.parseInt(process.env.ADMIN_REFRESH_TOKEN_DAYS, 10)
  const days = Number.isInteger(parsed) && parsed > 0 ? parsed : 7
  return days * 86_400_000
}

function clientIp(req) {
  return req.ip ?? req.socket?.remoteAddress ?? null
}

function readRefreshCookie(req) {
  const cookies = parseCookies(req?.headers?.cookie)
  return cookies[REFRESH_COOKIE_NAME] ?? null
}

function issueRefreshCookie(res, refreshToken) {
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, refreshCookieOptions(refreshDaysMs()))
}

function clearRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    path: COOKIE_PATH,
    sameSite: (process.env.ADMIN_REFRESH_COOKIE_SAME_SITE ?? 'lax').toLowerCase(),
    secure: (process.env.ADMIN_REFRESH_COOKIE_SECURE ?? 'false') === 'true',
  })
}

/** POST /api/zentex-2k27/admin/auth/login */
export async function adminLoginController(req, res, next) {
  try {
    const result = await loginAdmin({
      identifier: req.body?.identifier ?? req.body?.username,
      password: req.body?.password,
      ip: clientIp(req),
    })
    issueRefreshCookie(res, result.session.refreshToken)
    res.status(200).json({
      accessToken: result.accessToken,
      tokenType: 'Bearer',
      expiresInMinutes: Number(process.env.ADMIN_ACCESS_TOKEN_MINUTES ?? 15),
      admin: {
        id: result.admin.id,
        username: result.admin.username,
        email: result.admin.email,
        role: result.admin.role,
      },
    })
  } catch (error) {
    next(error)
  }
}

/** POST /api/zentex-2k27/admin/auth/refresh */
export async function adminRefreshController(req, res, next) {
  try {
    const refreshToken =
      readRefreshCookie(req) ?? (req.body?.refreshToken ?? null)
    const result = await refreshAdminSession({
      refreshToken,
      ip: clientIp(req),
    })
    issueRefreshCookie(res, result.session.refreshToken)
    res.status(200).json({
      accessToken: result.accessToken,
      tokenType: 'Bearer',
      expiresInMinutes: Number(process.env.ADMIN_ACCESS_TOKEN_MINUTES ?? 15),
      admin: {
        id: result.admin.id,
        username: result.admin.username,
        email: result.admin.email,
        role: result.admin.role,
      },
    })
  } catch (error) {
    next(error)
  }
}

/** POST /api/zentex-2k27/admin/auth/logout (authenticated) */
export async function adminLogoutController(req, res, next) {
  try {
    const refreshToken =
      readRefreshCookie(req) ?? (req.body?.refreshToken ?? null)
    await logoutAdmin({ refreshToken, ip: clientIp(req) })
    clearRefreshCookie(res)
    res.status(200).json({ status: 'ok', loggedOut: true })
  } catch (error) {
    next(error)
  }
}

/** GET /api/zentex-2k27/admin/auth/me (authenticated) */
export async function adminProfileController(req, res, next) {
  try {
    const profile = await getAdminProfile({ adminId: req.admin.id })
    res.status(200).json({
      adminId: profile.id,
      username: profile.username,
      email: profile.email,
      role: profile.role,
      isActive: profile.isActive,
      lastLoginAt: profile.lastLoginAt,
    })
  } catch (error) {
    next(error)
  }
}
