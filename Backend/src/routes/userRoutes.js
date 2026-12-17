import express from 'express'
import { Sequelize } from 'sequelize'
import { Task, User } from '../models/index.js'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import { asyncHandler } from '../utils/errors.js'
import { toPublicUser } from '../utils/taskMapper.js'

const router = express.Router()

router.get(
  '/',
  requireAuth,
  requireAdmin,
  asyncHandler(async (_req, res) => {
    const users = await User.findAll({
      order: [['id', 'ASC']],
      attributes: {
        include: [[Sequelize.fn('COUNT', Sequelize.col('tasks.id')), 'taskCount']],
      },
      include: [
        {
          model: Task,
          as: 'tasks',
          attributes: [],
        },
      ],
      group: ['User.id'],
    })

    res.status(200).json({
      success: true,
      data: users.map((u) => ({
        ...toPublicUser(u),
        taskCount: Number(u.get('taskCount') || 0),
      })),
    })
  })
)

export default router
