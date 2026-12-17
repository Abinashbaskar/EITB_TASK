import jwt from 'jsonwebtoken'
import { User } from '../models/index.js'
import { ApiError, asyncHandler } from '../utils/errors.js'

const JWT_SECRET =
  process.env.JWT_SECRET || 'eitb-super-secret-jwt-key-change-in-production'

export function signAuthToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  )
}

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || ''
  const [scheme, token] = authHeader.split(' ')

  if (scheme !== 'Bearer' || !token) {
    throw new ApiError(401, 'Authentication required. Missing Bearer token.')
  }

  let payload
  try {
    payload = jwt.verify(token, JWT_SECRET)
  } catch {
    throw new ApiError(401, 'Invalid or expired authentication token.')
  }

  const user = await User.findByPk(Number(payload.sub))
  if (!user) {
    throw new ApiError(401, 'Authenticated user no longer exists.')
  }

  req.user = user
  next()
})

export function requireAdmin(req, _res, next) {
  if (!req.user) {
    return next(new ApiError(401, 'Authentication required.'))
  }
  if (req.user.role !== 'Admin') {
    return next(new ApiError(403, 'Forbidden: Admin access is required.'))
  }
  return next()
}
