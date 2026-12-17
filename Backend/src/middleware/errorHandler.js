import { ApiError } from '../utils/errors.js'

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`))
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    })
  }

  if (err?.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      success: false,
      error: { message: 'A record with this unique field already exists.' },
    })
  }

  if (err?.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      success: false,
      error: { message: 'Referenced user record does not exist.' },
    })
  }

  if (err?.name === 'SequelizeValidationError') {
    return res.status(400).json({
      success: false,
      error: {
        message: err.errors?.[0]?.message || 'Validation error.',
      },
    })
  }

  console.error('Unhandled server error:', err)
  return res.status(500).json({
    success: false,
    error: { message: 'Internal server error.' },
  })
}
