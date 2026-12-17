import { useEffect, useState } from 'react'
import { Loader2, X } from 'lucide-react'
import { PRIORITIES, STATUSES } from '../data/tasks'
import { fetchUsersApi } from '../services/taskApi'

function getTodayIso() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function TaskFormModal({ initialTask, onClose, onSubmitTask }) {
  const isEditing = Boolean(initialTask)
  const todayIso = getTodayIso()

  const [users, setUsers] = useState([])
  const [isLoadingUsers, setIsLoadingUsers] = useState(true)
  const [title, setTitle] = useState(initialTask?.title ?? '')
  const [description, setDescription] = useState(initialTask?.description ?? '')
  const [status, setStatus] = useState(initialTask?.status ?? 'Pending')
  const [priority, setPriority] = useState(initialTask?.priority ?? 'Medium')
  const [dueDate, setDueDate] = useState(initialTask?.dueDate ?? todayIso)
  const [assignedTo, setAssignedTo] = useState(
    initialTask?.assignedTo ? String(initialTask.assignedTo) : ''
  )
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    let cancelled = false
    setIsLoadingUsers(true)
    fetchUsersApi()
      .then((list) => {
        if (cancelled) return
        setUsers(list)
        if (!initialTask?.assignedTo && list.length > 0) {
          const firstMember = list.find((u) => u.role !== 'Admin') || list[0]
          setAssignedTo(String(firstMember.id))
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setSubmitError(err.message || 'Failed to load team members.')
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingUsers(false)
      })
    return () => {
      cancelled = true
    }
  }, [initialTask])

  function validateForm() {
    const nextErrors = {}
    const trimmedTitle = title.trim()
    const trimmedDescription = description.trim()

    if (!trimmedTitle) {
      nextErrors.title = 'Task title is required.'
    } else if (trimmedTitle.length < 3) {
      nextErrors.title = 'Task title must be at least 3 characters.'
    } else if (trimmedTitle.length > 100) {
      nextErrors.title = 'Task title must be 100 characters or fewer.'
    }

    if (!trimmedDescription) {
      nextErrors.description = 'Description is required.'
    } else if (trimmedDescription.length < 10) {
      nextErrors.description = 'Description must be at least 10 characters.'
    }

    if (!dueDate) {
      nextErrors.dueDate = 'Due date is required.'
    } else if ((!isEditing || dueDate !== initialTask.dueDate) && dueDate < todayIso) {
      nextErrors.dueDate = 'Due date cannot be earlier than today.'
    }

    if (!assignedTo) {
      nextErrors.assignedTo = 'Please select an assignee.'
    }

    return nextErrors
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const validationErrors = validateForm()
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    setSubmitError('')
    setIsSaving(true)
    try {
      await onSubmitTask(
        {
          title: title.trim(),
          description: description.trim(),
          status,
          priority,
          dueDate,
          assignedTo: Number(assignedTo),
        },
        initialTask?.id
      )
      onClose()
    } catch (err) {
      setSubmitError(err.message || 'Unable to save task. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]">
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-modal-title"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 id="task-form-modal-title" className="text-lg font-bold text-slate-900">
              {isEditing ? `Edit Task #${initialTask.id}` : 'Create New Task'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {isEditing
                ? 'Update task details, status, priority, or assignee.'
                : 'Fill in the details below to assign a new task.'}
            </p>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitError && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
          >
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <div>
            <label htmlFor="task-title" className="block text-xs font-semibold text-slate-700">
              Task Title <span className="text-rose-500">*</span>
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value)
                if (errors.title) setErrors((prev) => ({ ...prev, title: '' }))
              }}
              placeholder="e.g., Implement OAuth callback"
              className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                errors.title
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
              }`}
            />
            {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title}</p>}
          </div>

          <div>
            <label htmlFor="task-description" className="block text-xs font-semibold text-slate-700">
              Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="task-description"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value)
                if (errors.description) setErrors((prev) => ({ ...prev, description: '' }))
              }}
              placeholder="Provide clear acceptance criteria and scope..."
              className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                errors.description
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600">{errors.description}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="task-status" className="block text-xs font-semibold text-slate-700">
                Status
              </label>
              <select
                id="task-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="task-priority" className="block text-xs font-semibold text-slate-700">
                Priority
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="task-assignee" className="block text-xs font-semibold text-slate-700">
                Assign To <span className="text-rose-500">*</span>
              </label>
              <select
                id="task-assignee"
                disabled={isLoadingUsers}
                value={assignedTo}
                onChange={(e) => {
                  setAssignedTo(e.target.value)
                  if (errors.assignedTo) setErrors((prev) => ({ ...prev, assignedTo: '' }))
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-50"
              >
                {isLoadingUsers ? (
                  <option value="">Loading users...</option>
                ) : (
                  users.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name} ({member.role})
                    </option>
                  ))
                )}
              </select>
              {errors.assignedTo && (
                <p className="mt-1 text-xs text-rose-600">{errors.assignedTo}</p>
              )}
            </div>

            <div>
              <label htmlFor="task-due-date" className="block text-xs font-semibold text-slate-700">
                Due Date <span className="text-rose-500">*</span>
              </label>
              <input
                id="task-due-date"
                type="date"
                min={!isEditing ? todayIso : undefined}
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value)
                  if (errors.dueDate) setErrors((prev) => ({ ...prev, dueDate: '' }))
                }}
                className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  errors.dueDate
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                }`}
              />
              {errors.dueDate && (
                <p className="mt-1 text-xs text-rose-600">{errors.dueDate}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || isLoadingUsers}
              className="inline-flex items-center gap-2 rounded-lg bg-[#4f46e5] px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-[#4338ca] disabled:opacity-70"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {isSaving
                  ? isEditing
                    ? 'Saving...'
                    : 'Creating...'
                  : isEditing
                    ? 'Save Changes'
                    : 'Create Task'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
