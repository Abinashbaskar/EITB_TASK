export const VALID_PRIORITIES = ['Low', 'Medium', 'High']
export const VALID_STATUSES = ['Pending', 'In Progress', 'Completed']

export function toPublicUser(user) {
  if (!user) return null
  const parts = user.name.split(' ').filter(Boolean)
  let initials = 'U'
  if (parts.length === 1) {
    initials = parts[0].slice(0, 2).toUpperCase()
  } else if (parts.length >= 2 && /^\d+$/.test(parts[parts.length - 1])) {
    initials = `${parts[0][0]}${parts[parts.length - 1]}`.toUpperCase()
  } else if (parts.length >= 2) {
    initials = `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }

  return {
    id: user.id,
    name: user.name,
    initials,
    email: user.email,
    role: user.role === 'Member' ? 'Team Member' : user.role,
    jobTitle: user.jobTitle || '',
    createdAt: user.created_at
      ? new Date(user.created_at).toISOString().slice(0, 10)
      : null,
  }
}

export function toPublicTask(task) {
  const dueDateStr =
    typeof task.dueDate === 'string'
      ? task.dueDate.slice(0, 10)
      : new Date(task.dueDate).toISOString().slice(0, 10)

  return {
    id: task.code,
    numericId: task.id,
    title: task.title,
    description: task.description,
    assignedTo: task.assignedTo,
    assignee: task.assignee ? toPublicUser(task.assignee) : undefined,
    priority: task.priority,
    status: task.status,
    dueDate: dueDateStr,
    createdAt: new Date(task.created_at).toISOString().slice(0, 10),
    updatedAt: new Date(task.updated_at).toISOString().slice(0, 10),
  }
}

export function getTodayIso() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
