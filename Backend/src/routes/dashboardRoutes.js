import express from 'express'
import { Task } from '../models/index.js'
import { requireAuth } from '../middleware/auth.js'
import { asyncHandler } from '../utils/errors.js'

const router = express.Router()

router.get(
  '/stats',
  requireAuth,
  asyncHandler(async (req, res) => {
    const isAdmin = req.user.role === 'Admin'
    const onlyOwn = req.query.onlyOwn === 'true'
    const baseWhere = isAdmin && !onlyOwn ? {} : { assignedTo: req.user.id }

    const [total, pending, inProgress, completed, highPriority] = await Promise.all([
      Task.count({ where: baseWhere }),
      Task.count({ where: { ...baseWhere, status: 'Pending' } }),
      Task.count({ where: { ...baseWhere, status: 'In Progress' } }),
      Task.count({ where: { ...baseWhere, status: 'Completed' } }),
      Task.count({ where: { ...baseWhere, priority: 'High' } }),
    ])

    res.status(200).json({
      success: true,
      data: {
        total,
        pending,
        inProgress,
        completed,
        highPriority,
      },
    })
  })
)

export default router
