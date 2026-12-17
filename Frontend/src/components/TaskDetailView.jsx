import { memo } from 'react'
import {
  ArrowLeft,
  Calendar,
  Loader2,
  Lock,
  Pencil,
  Trash2,
} from 'lucide-react'
import { formatDueDate, STATUSES } from '../data/tasks'
import { permissions } from '../store/authSlice'
import { MemberAvatar } from './MemberAvatar'

const STATUS_BADGE_STYLES = {
  Pending: 'bg-amber-100/90 text-amber-800 border-amber-200',
  'In Progress': 'bg-indigo-100/90 text-indigo-700 border-indigo-200',
  Completed: 'bg-emerald-100/90 text-emerald-700 border-emerald-200',
}

const PRIORITY_BADGE_STYLES = {
  High: 'bg-rose-100/90 text-rose-700',
  Medium: 'bg-amber-100/90 text-amber-800',
  Low: 'bg-emerald-100/90 text-emerald-700',
}

export const TaskDetailView = memo(function TaskDetailView({
  task,
  error,
  isLoading,
  currentUser,
  isUpdatingStatus,
  onBack,
  onUpdateStatus,
  onEditTask,
  onDeleteTask,
}) {
  if (isLoading) {
    return (
      <section className="rounded-xl border border-slate-200/80 bg-white p-10 text-center shadow-xs">
        <div className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading task details...</span>
        </div>
      </section>
    )
  }

  if (error || !task || !permissions.canViewTask(currentUser, task)) {
    return (
      <section className="rounded-xl border border-rose-200 bg-white p-8 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">
          {error ? 'Access Denied' : 'Task Unavailable'}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          {error ||
            'You do not have permission to view this task, or it no longer exists.'}
        </p>
        <button
          type="button"
          onClick={onBack}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#4f46e5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338ca]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Tasks</span>
        </button>
      </section>
    )
  }

  const assignee = task.assignee || {
    id: task.assignedTo,
    name: 'Unassigned',
    initials: 'UN',
    jobTitle: '',
  }
  const canEdit = permissions.canEditTask(currentUser)
  const canDelete = permissions.canDeleteTask(currentUser)
  const canUpdateStatus = permissions.canUpdateTaskStatus(currentUser, task)

  return (
    <section className="space-y-5" aria-label="Task detail view">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-medium text-slate-700 shadow-2xs transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </button>

        {(canEdit || canDelete) && (
          <div className="flex items-center gap-2.5">
            {canEdit && (
              <button
                type="button"
                onClick={() => onEditTask(task)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-medium text-slate-700 shadow-2xs transition hover:bg-slate-50"
              >
                <Pencil className="h-4 w-4 text-slate-500" />
                <span>Edit Task</span>
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => onDeleteTask(task)}
                className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-[13px] font-medium text-rose-700 transition hover:bg-rose-100"
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete</span>
              </button>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)] lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
              #{task.id}
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                STATUS_BADGE_STYLES[task.status] || STATUS_BADGE_STYLES.Pending
              }`}
            >
              {task.status}
            </span>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                PRIORITY_BADGE_STYLES[task.priority] || PRIORITY_BADGE_STYLES.Medium
              }`}
            >
              {task.priority} Priority
            </span>
          </div>

          <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            {task.title}
          </h2>

          <div className="mt-5 border-t border-slate-100 pt-5">
            <h3 className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              Description
            </h3>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {task.description}
            </p>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                Update Task Status
              </h3>
              {isUpdatingStatus && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Updating...
                </span>
              )}
            </div>

            {canUpdateStatus ? (
              <div className="mt-3 flex flex-wrap gap-2.5">
                {STATUSES.map((statusOption) => {
                  const isCurrent = task.status === statusOption
                  return (
                    <button
                      key={statusOption}
                      type="button"
                      disabled={isCurrent || isUpdatingStatus}
                      onClick={() => onUpdateStatus(task.id, statusOption)}
                      className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
                        isCurrent
                          ? 'border-[#4f46e5] bg-[#eceeff] text-[#4f46e5]'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      } disabled:cursor-default`}
                    >
                      {statusOption}
                    </button>
                  )
                })}
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-500">
                You only have permission to update status on tasks assigned to you.
              </p>
            )}
          </div>
        </div>

        <aside className="space-y-4 rounded-xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
          <h3 className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
            Task Details
          </h3>

          <div className="space-y-4 border-t border-slate-100 pt-4 text-sm">
            <div>
              <div className="text-xs font-medium text-slate-400">Assignee</div>
              <div className="mt-1.5 flex items-center gap-2.5">
                <MemberAvatar member={assignee} size="lg" />
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    {assignee.name}
                  </div>
                  <div className="text-xs text-slate-500">{assignee.jobTitle}</div>
                </div>
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-400">Due Date</div>
              <div className="mt-1 flex items-center gap-2 text-sm font-medium text-slate-800">
                <Calendar className="h-4 w-4 text-slate-400" />
                <span>{formatDueDate(task.dueDate)}</span>
              </div>
            </div>

            {task.createdAt && (
              <div>
                <div className="text-xs font-medium text-slate-400">Created At</div>
                <div className="mt-1 text-sm font-medium text-slate-700">
                  {formatDueDate(task.createdAt)}
                </div>
              </div>
            )}

            {task.updatedAt && (
              <div>
                <div className="text-xs font-medium text-slate-400">Updated At</div>
                <div className="mt-1 text-sm font-medium text-slate-700">
                  {formatDueDate(task.updatedAt)}
                </div>
              </div>
            )}

            <div>
              <div className="text-xs font-medium text-slate-400">Your Access Level</div>
              <div className="mt-1 inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                {currentUser.role === 'Admin'
                  ? 'Full Admin Access'
                  : 'Assignee Status Access'}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  )
})
