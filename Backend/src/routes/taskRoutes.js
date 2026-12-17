import express from 'express'
import { Op } from 'sequelize'
import { sequelize, Task, User } from '../models/index.js'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import { ApiError, asyncHandler } from '../utils/errors.js'
import {
  getTodayIso,
  toPublicTask,
  VALID_PRIORITIES,
  VALID_STATUSES,
} from '../utils/taskMapper.js'

const router = express.Router()

async function findTaskByIdentifier(idParam) {
  const trimmed = String(idParam || '').trim()
  if (!trimmed) return null

  const include = [{ model: User, as: 'assignee' }]
  if (/^T-\d+$/i.test(trimmed)) {
    return Task.findOne({ where: { code: trimmed.toUpperCase() }, include })
  }
  if (/^\d+$/.test(trimmed)) {
    return Task.findByPk(Number(trimmed), { include })
  }
  return null
}

function isValidIsoDate(dateStr) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false
  }
  const parsed = new Date(`${dateStr}T00:00:00.000Z`)
  return !Number.isNaN(parsed.getTime())
}

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const rawPage = req.query.page ?? '1'
    const rawLimit = req.query.limit ?? '9'
    const page = Number(rawPage)
    const limit = Number(rawLimit)

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 50
    ) {
      throw new ApiError(
        400,
        'Invalid pagination parameters. Page must be >= 1 and limit must be between 1 and 50.'
      )
    }

    const search = typeof req.query.search === 'string' ? req.query.search.trim() : ''
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : 'All'
    const priority = typeof req.query.priority === 'string' ? req.query.priority.trim() : 'All'
    const sortBy = typeof req.query.sortBy === 'string' ? req.query.sortBy.trim() : 'dueDate'
    const onlyOwn = req.query.onlyOwn === 'true'

    const where = {}
    if (req.user.role !== 'Admin' || onlyOwn) {
      where.assignedTo = req.user.id
    }

    if (status && status !== 'All') {
      if (!VALID_STATUSES.includes(status)) {
        throw new ApiError(400, `Invalid status filter "${status}".`)
      }
      where.status = status
    }

    if (priority && priority !== 'All') {
      if (!VALID_PRIORITIES.includes(priority)) {
        throw new ApiError(400, `Invalid priority filter "${priority}".`)
      }
      where.priority = priority
    }

    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
        { code: { [Op.iLike]: `%${search}%` } },
      ]
    }

    let order = [['due_date', 'ASC']]
    if (sortBy === 'createdAt') order = [['created_at', 'DESC']]
    else if (sortBy === 'priority') order = [['priority', 'DESC']]
    else if (sortBy === 'title') order = [['title', 'ASC']]

    const total = await Task.count({ where })
    const totalPages = Math.max(1, Math.ceil(total / limit))
    const safePage = Math.min(page, totalPages)

    const tasks = await Task.findAll({
      where,
      order,
      offset: (safePage - 1) * limit,
      limit,
      include: [{ model: User, as: 'assignee' }],
    })

    res.status(200).json({
      success: true,
      data: tasks.map(toPublicTask),
      pagination: {
        page: safePage,
        limit,
        total,
        totalPages,
      },
    })
  })
)

router.get(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const task = await findTaskByIdentifier(req.params.id)
    if (!task) {
      throw new ApiError(404, `Task "${req.params.id}" was not found.`)
    }

    if (req.user.role !== 'Admin' && task.assignedTo !== req.user.id) {
      throw new ApiError(403, `Forbidden: You cannot access task ${task.code}.`)
    }

    res.status(200).json({
      success: true,
      data: toPublicTask(task),
    })
  })
)

router.post(
  '/',
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : ''
    const description =
      typeof req.body?.description === 'string' ? req.body.description.trim() : ''
    const status = req.body?.status ?? 'Pending'
    const priority = req.body?.priority ?? 'Medium'
    const assignedTo = Number(req.body?.assignedTo)
    const dueDateStr = req.body?.dueDate

    if (!title || title.length < 3 || title.length > 100) {
      throw new ApiError(400, 'Title is required and must be between 3 and 100 characters.')
    }
    if (!description || description.length < 10) {
      throw new ApiError(400, 'Description is required and must be at least 10 characters.')
    }
    if (!VALID_STATUSES.includes(status)) {
      throw new ApiError(
        400,
        `Invalid status "${status}". Expected: ${VALID_STATUSES.join(', ')}.`
      )
    }
    if (!VALID_PRIORITIES.includes(priority)) {
      throw new ApiError(
        400,
        `Invalid priority "${priority}". Expected: ${VALID_PRIORITIES.join(', ')}.`
      )
    }

    if (!Number.isInteger(assignedTo) || assignedTo < 1) {
      throw new ApiError(400, 'A valid assignedTo user ID is required.')
    }
    const assignee = await User.findByPk(assignedTo)
    if (!assignee) {
      throw new ApiError(400, 'Assigned user does not exist.')
    }

    if (!isValidIsoDate(dueDateStr)) {
      throw new ApiError(400, 'A valid dueDate (YYYY-MM-DD) is required.')
    }
    if (dueDateStr < getTodayIso()) {
      throw new ApiError(400, 'Due date cannot be earlier than today.')
    }

    const created = await sequelize.transaction(async (transaction) => {
      const latest = await Task.findOne({
        order: [['id', 'DESC']],
        transaction,
      })
      const nextNum = (latest?.id || 0) + 1
      const code = `T-${String(nextNum).padStart(3, '0')}`

      const row = await Task.create(
        {
          code,
          title,
          description,
          assignedTo,
          priority,
          status,
          dueDate: dueDateStr,
        },
        { transaction }
      )

      return Task.findByPk(row.id, {
        include: [{ model: User, as: 'assignee' }],
        transaction,
      })
    })

    res.status(201).json({
      success: true,
      data: toPublicTask(created),
    })
  })
)

async function handleAdminTaskUpdate(req, res) {
  const existing = await findTaskByIdentifier(req.params.id)
  if (!existing) {
    throw new ApiError(404, `Task "${req.params.id}" was not found.`)
  }

  const updateData = {}

  if (req.body?.title !== undefined) {
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : ''
    if (!title || title.length < 3 || title.length > 100) {
      throw new ApiError(400, 'Title must be between 3 and 100 characters.')
    }
    updateData.title = title
  }

  if (req.body?.description !== undefined) {
    const description =
      typeof req.body.description === 'string' ? req.body.description.trim() : ''
    if (!description || description.length < 10) {
      throw new ApiError(400, 'Description must be at least 10 characters.')
    }
    updateData.description = description
  }

  if (req.body?.status !== undefined) {
    if (!VALID_STATUSES.includes(req.body.status)) {
      throw new ApiError(400, `Invalid status "${req.body.status}".`)
    }
    updateData.status = req.body.status
  }

  if (req.body?.priority !== undefined) {
    if (!VALID_PRIORITIES.includes(req.body.priority)) {
      throw new ApiError(400, `Invalid priority "${req.body.priority}".`)
    }
    updateData.priority = req.body.priority
  }

  if (req.body?.assignedTo !== undefined) {
    const assignedTo = Number(req.body.assignedTo)
    const assignee = Number.isInteger(assignedTo)
      ? await User.findByPk(assignedTo)
      : null
    if (!assignee) {
      throw new ApiError(400, 'Assigned user does not exist.')
    }
    updateData.assignedTo = assignedTo
  }

  if (req.body?.dueDate !== undefined) {
    if (!isValidIsoDate(req.body.dueDate)) {
      throw new ApiError(400, 'Invalid dueDate format (expected YYYY-MM-DD).')
    }
    const existingDueIso = String(existing.dueDate).slice(0, 10)
    if (req.body.dueDate !== existingDueIso && req.body.dueDate < getTodayIso()) {
      throw new ApiError(400, 'Due date cannot be earlier than today.')
    }
    updateData.dueDate = req.body.dueDate
  }

  await existing.update(updateData)
  const reloaded = await Task.findByPk(existing.id, {
    include: [{ model: User, as: 'assignee' }],
  })

  res.status(200).json({
    success: true,
    data: toPublicTask(reloaded),
  })
}

router.put('/:id', requireAuth, requireAdmin, asyncHandler(handleAdminTaskUpdate))
router.patch('/:id', requireAuth, requireAdmin, asyncHandler(handleAdminTaskUpdate))

router.patch(
  '/:id/status',
  requireAuth,
  asyncHandler(async (req, res) => {
    const existing = await findTaskByIdentifier(req.params.id)
    if (!existing) {
      throw new ApiError(404, `Task "${req.params.id}" was not found.`)
    }

    if (req.user.role !== 'Admin' && existing.assignedTo !== req.user.id) {
      throw new ApiError(
        403,
        'Forbidden: You can only update the status of tasks assigned to you.'
      )
    }

    const nextStatus = req.body?.status
    if (!VALID_STATUSES.includes(nextStatus)) {
      throw new ApiError(
        400,
        `Invalid status "${nextStatus}". Expected: ${VALID_STATUSES.join(', ')}.`
      )
    }

    await existing.update({ status: nextStatus })
    const reloaded = await Task.findByPk(existing.id, {
      include: [{ model: User, as: 'assignee' }],
    })

    res.status(200).json({
      success: true,
      data: toPublicTask(reloaded),
    })
  })
)

router.delete(
  '/:id',
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const existing = await findTaskByIdentifier(req.params.id)
    if (!existing) {
      throw new ApiError(404, `Task "${req.params.id}" was not found.`)
    }

    await existing.destroy()

    res.status(200).json({
      success: true,
      data: { deletedId: existing.code },
    })
  })
)

export default router
