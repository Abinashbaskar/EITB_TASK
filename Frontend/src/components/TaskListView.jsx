import { memo } from 'react'
import { Calendar, Eye, Pencil, Trash2 } from 'lucide-react'
import { formatDueDate, STATUSES } from '../data/tasks'
import { permissions } from '../store/authSlice'
import { MemberAvatar } from './MemberAvatar'

const STATUS_PILL = {
  Pending: 'bg-amber-100/90 text-amber-800',
  'In Progress': 'bg-indigo-100/90 text-indigo-700',
  Completed: 'bg-emerald-100/90 text-emerald-700',
}

const PRIORITY_PILL = {
  High: 'bg-rose-100/90 text-rose-700',
  Medium: 'bg-amber-100/90 text-amber-800',
  Low: 'bg-emerald-100/90 text-emerald-700',
}

export const TaskListView = memo(function TaskListView({
  tasks,
  currentUser,
  onSelectTask,
  onUpdateStatus,
  onEditTask,
  onDeleteTask,
  onResetFilters,
}) {
  const canEdit = permissions.canEditTask(currentUser)
  const canDelete = permissions.canDeleteTask(currentUser)

  if (tasks.length === 0) {
    return (
      <section className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <h3 className="text-sm font-semibold text-slate-900">No tasks found</h3>
        <p className="mt-1 text-xs text-slate-500">
          No tasks match your current search or filter selection.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-4 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          Reset Filters
        </button>
      </section>
    )
  }

  return (
    <section
      className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
      aria-label="Task listing table"
    >
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/80 text-xs font-semibold text-slate-500">
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Task</th>
              <th className="px-4 py-3">Assignee</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Due Date</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tasks.map((task) => {
              const member = task.assignee || {
                id: task.assignedTo,
                name: 'Unassigned',
                initials: 'UN',
              }
              const canUpdateThisStatus = permissions.canUpdateTaskStatus(currentUser, task)

              return (
                <tr key={task.id} className="transition hover:bg-slate-50/70">
                  <td className="px-4 py-3.5 text-xs font-semibold text-slate-400">
                    #{task.id}
                  </td>

                  <td className="max-w-xs px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => onSelectTask(task.id)}
                      className="text-left font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {task.title}
                    </button>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {task.description}
                    </p>
                  </td>

                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <MemberAvatar member={member} />
                      <span className="text-xs font-medium text-slate-700 whitespace-nowrap">
                        {member.name}
                      </span>
                    </div>
                  </td>

                  <td className="px-4 py-3.5">
                    {canUpdateThisStatus ? (
                      <select
                        value={task.status}
                        aria-label={`Change status for ${task.title}`}
                        onChange={(e) => onUpdateStatus(task.id, e.target.value)}
                        className={`rounded-full border-0 px-2.5 py-1 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/30 ${
                          STATUS_PILL[task.status] || STATUS_PILL.Pending
                        }`}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s} className="bg-white text-slate-800">
                            {s}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          STATUS_PILL[task.status] || STATUS_PILL.Pending
                        }`}
                      >
                        {task.status}
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        PRIORITY_PILL[task.priority] || PRIORITY_PILL.Medium
                      }`}
                    >
                      {task.priority}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {formatDueDate(task.dueDate)}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onSelectTask(task.id)}
                        title="View Details"
                        aria-label={`View details for ${task.title}`}
                        className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                      >
                        <Eye className="h-4 w-4" />
                      </button>

                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => onEditTask(task)}
                          title="Edit Task"
                          aria-label={`Edit ${task.title}`}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                      )}

                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => onDeleteTask(task)}
                          title="Delete Task"
                          aria-label={`Delete ${task.title}`}
                          className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
})
