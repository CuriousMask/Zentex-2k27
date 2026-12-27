/**
 * Centralized error-handling middleware.
 * Responds with JSON and never leaks stack traces in production.
 */
export function errorHandler(error, _req, res, _next) {
  const candidateStatus =
    error?.statusCode ?? error?.status ?? 500
  const statusCode =
    Number.isInteger(candidateStatus) &&
    candidateStatus >= 400 &&
    candidateStatus < 600
      ? candidateStatus
      : 500

  const response = {
    status: 'error',
    statusCode,
    message:
      statusCode === 500 && error?.message
        ? 'Internal server error'
        : error?.message ?? 'Unexpected server error',
  }

  if (Array.isArray(error?.errors) && error.errors.length > 0) {
    response.errors = error.errors.map((item) => ({
      field: item?.field ?? 'unknown',
      message: item?.message ?? 'Invalid value.',
    }))
  }

  if (!response.message) response.message = 'Unexpected server error'

  if (process.env.NODE_ENV !== 'production' && error?.stack) {
    response.stack = error.stack
  }

  res.status(statusCode).json(response)
}
