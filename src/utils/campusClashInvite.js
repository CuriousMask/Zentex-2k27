/**
 * Campus Clash WhatsApp invitation helpers.
 *
 * Pure module (no React) so the visibility rule is directly unit-testable.
 * The success page must show the invitation immediately after a successful
 * Campus Clash submission — including while the registration status is still
 * 'pending'. Admin verification is never required for display.
 */

/** Event identifier used to distinguish the Campus Clash registration flow. */
export const CAMPUS_CLASH_EVENT_ID = 'CAMPUS CLASH'

/** Official Campus Clash WhatsApp group invitation (external, user-initiated). */
export const CAMPUS_CLASH_WHATSAPP_URL =
  'https://chat.whatsapp.com/H6VcyWDqAKK4CK3uyx5Dh5?s=cl&p=a&iam=2'

/**
 * Normalizes any event identifier form to a comparable uppercase key.
 * Accepts event codes ('CAMPUS CLASH'), slugs ('campus-clash'), or event
 * objects carrying id/name/slug/code fields.
 */
function normalizeEventKey(value) {
  let raw = value
  if (raw && typeof raw === 'object') {
    raw = raw.id ?? raw.code ?? raw.name ?? raw.slug ?? null
  }
  if (typeof raw !== 'string') return ''
  return raw.trim().toUpperCase().replace(/-/g, ' ')
}

/**
 * Decides whether the WhatsApp invitation block should render.
 *
 * @param {object} state — the full react-router location.state object.
 *   Reads `eventIds` from either the state root or `state.registration.eventIds`
 *   so the page stays correct regardless of where the sender attached them.
 * @returns {boolean}
 */
export function shouldShowCampusClashWhatsAppInvite(state) {
  const registration = state?.registration

  // Only a successfully created submission may show the invitation.
  if (!registration?.registrationId) return false

  const rawIds = Array.isArray(state?.eventIds)
    ? state.eventIds
    : Array.isArray(registration.eventIds)
      ? registration.eventIds
      : []

  const normalized = rawIds.map(normalizeEventKey)
  return normalized.includes(
    normalizeEventKey(CAMPUS_CLASH_EVENT_ID),
  )
}
