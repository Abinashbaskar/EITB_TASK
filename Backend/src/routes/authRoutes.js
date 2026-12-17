import express from 'express'
import bcrypt from 'bcryptjs'
import { User } from '../models/index.js'
import { requireAuth, signAuthToken } from '../middleware/auth.js'
import { ApiError, asyncHandler } from '../utils/errors.js'
import { toPublicUser } from '../utils/taskMapper.js'

const router = express.Router()

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const email =
      typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const password = typeof req.body?.password === 'string' ? req.body.password : ''

    if (!email || !password) {
      throw new ApiError(400, 'Email and password are required.')
    }

    const user = await User.findOne({ where: { email } })
    if (!user) {
      throw new ApiError(401, 'Invalid email or password.')
    }

    const matches = await bcrypt.compare(password, user.password)
    if (!matches) {
      throw new ApiError(401, 'Invalid email or password.')
    }

    const token = signAuthToken(user)
    res.status(200).json({
      success: true,
      data: {
        token,
        user: toPublicUser(user),
      },
    })
  })
)

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.status(200).json({
      success: true,
      data: {
        user: toPublicUser(req.user),
      },
    })
  })
)

export default router
