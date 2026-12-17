import { memo, useEffect, useRef, useState } from 'react'
import { Calendar, MoreVertical } from 'lucide-react'
import { formatDueDate, STATUSES } from '../data/tasks'
import { permissions } from '../store/authSlice'
import { MemberAvatar } from './MemberAvatar'

const PRIORITY_STYLES = {
  High: 'bg-rose-100/90 text-rose-700',
  Medium: 'bg-amber-100/90 text-amber-800',
  Low: 'bg-emerald-100/90 text-emerald-700',
}

export const TaskCard = memo(function TaskCard({
  task,
  currentUser,
  onSelectTask,
  onMoveStatus,
  onEditTask,
  onDeleteTask,
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  const member = task.assignee || {
    id: task.assignedTo,
    name: 'Unassigned',
    initials: 'UN',
  }
  const canUpdateStatus = permissions.canUpdateTaskStatus(currentUser, task)
  const canEdit = permissions.canEditTask(currentUser)
  const canDelete = permissions.canDeleteTask(currentUser)

  useEffect(() => {
    if (!menuOpen) return
    function handleOutsideClick(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [menuOpen])

  return (
    <article
      draggable={canUpdateStatus}
      onDragStart={(e) => {
        if (!canUpdateStatus) return
        e.dataTransfer.setData('text/plain', task.id)
      }}
      className="group relative rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition hover:border-slate-300 hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelectTask(task.id)}
          className="text-left text-[14.5px] font-semibold leading-snug text-slate-900 transition hover:text-indigo-600"
        >
          {task.title}
        </button>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label={`Actions for ${task.title}`}
          >
            <MoreVertical className="h-4 w-4" />
          </button>

          {menuOpen && (
            <div className="absolute top-7 right-0 z-20 w-44 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
              <button
                type="button"
                onClick={() => {
                  onSelectTask(task.id)
                  setMenuOpen(false)
                }}
                className="block w-full px-3 py-1.5 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                View details
              </button>

              {canUpdateStatus &&
                STATUSES.filter((s) => s !== task.status).map((targetStatus) => (
                  <button
                    key={targetStatus}
                    type="button"
                    onClick={() => {
                      onMoveStatus(task.id, targetStatus)
                      setMenuOpen(false)
                    }}
                    className="block w-full px-3 py-1.5 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Move to {targetStatus}
                  </button>
                ))}

              {(canEdit || canDelete) && (
                <div className="my-1 border-t border-slate-100" />
              )}

              {canEdit && (
                <button
                  type="button"
                  onClick={() => {
                    onEditTask(task)
                    setMenuOpen(false)
                  }}
                  className="block w-full px-3 py-1.5 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Edit task
                </button>
              )}

              {canDelete && (
                <button
                  type="button"
                  onClick={() => {
                    onDeleteTask(task)
                    setMenuOpen(false)
                  }}
                  className="block w-full px-3 py-1.5 text-left text-xs font-medium text-rose-600 hover:bg-rose-50"
                >
                  Delete task
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <p
        onClick={() => onSelectTask(task.id)}
        className="mt-1 cursor-pointer truncate text-[12.5px] text-slate-500"
      >
        {task.description}
      </p>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MemberAvatar member={member} />
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium
            }`}
          >
            {task.priority}
          </span>
        </div>

        <div className="flex items-center gap-2.5 text-[11.5px] text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>{formatDueDate(task.dueDate)}</span>
          </span>
          <span className="font-medium text-slate-400">#{task.id}</span>
        </div>
      </div>
    </article>
  )
})
