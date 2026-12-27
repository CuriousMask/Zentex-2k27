/**
 * Minimal cookie helpers so the refresh token flow needs no extra dependency.
 * Only parsing (reading the browser's Cookie header) is implemented here;
 * setting cookies uses res.cookie() built into Express.
 */

export function parseCookies(headerValue) {
  const cookies = {}
  if (!headerValue || typeof headerValue !== 'string') return cookies

  for (const part of headerValue.split(';')) {
    const separator = part.indexOf('=')
    if (separator <= 0) continue
    const name = part.slice(0, separator).trim()
    const value = part.slice(separator + 1).trim()
    if (name) cookies[name] = decodeURIComponent(value)
  }

  return cookies
}
