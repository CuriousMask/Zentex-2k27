/**
 * Small HTTP error type used by services/controllers so the centralized
 * error handler can map failures to consistent JSON responses.
 */
export class HttpError extends Error {
  constructor(statusCode, message) {
    super(message)
    this.name = 'HttpError'
    this.statusCode = statusCode
  }
}

export function createHttpError(statusCode, message) {
  return new HttpError(statusCode, message)
}
