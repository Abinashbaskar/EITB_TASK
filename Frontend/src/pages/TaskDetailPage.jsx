import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { DeleteConfirmModal } from '../components/DeleteConfirmModal'
import { TaskDetailView } from '../components/TaskDetailView'
import { TaskFormModal } from '../components/TaskFormModal'
import { useAuth } from '../context/useAuth'
import {
  deleteTaskApi,
  fetchTaskByIdApi,
  permissions,
  updateTaskApi,
} from '../services/taskApi'

export function TaskDetailPage() {
  const { taskId } = useParams()
  const { currentUser, logout } = useAuth()
  const navigate = useNavigate()

  const normalizedId = (taskId || '').toUpperCase()
  const [task, setTask] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)

  const [editOpen, setEditOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function loadDetail() {
      setIsLoading(true)
      setError('')
      try {
        const result = await fetchTaskByIdApi(currentUser, normalizedId)
        if (!cancelled) setTask(result)
      } catch (err) {
        if (err.status === 401) {
          logout()
          return
        }
        if (!cancelled) {
          setTask(null)
          setError(err.message || 'Unable to load task details.')
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    loadDetail()
    return () => {
      cancelled = true
    }
  }, [currentUser, normalizedId, logout])

  async function handleUpdateStatus(id, nextStatus) {
    setActionError('')
    setIsUpdatingStatus(true)
    try {
      const updated = await updateTaskApi(currentUser, id, { status: nextStatus })
      setTask(updated)
    } catch (err) {
      if (err.status === 401) {
        logout()
        return
      }
      setActionError(err.message || 'Unable to update task status.')
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  async function handleSaveEdit(payload, existingId) {
    const updated = await updateTaskApi(currentUser, existingId, payload)
    setTask(updated)
  }

  async function handleConfirmDelete(id) {
    setDeleteError('')
    setIsDeleting(true)
    try {
      await deleteTaskApi(currentUser, id)
      setDeleteTarget(null)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      if (err.status === 401) {
        logout()
        return
      }
      setDeleteError(err.message || 'Unable to delete task.')
    } finally {
      setIsDeleting(false)
    }
  }

  const canEdit = permissions.canEditTask(currentUser)

  return (
    <>
      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-slate-900 sm:text-[28px]">
          Task #{normalizedId}
        </h1>
        <p className="mt-0.5 text-[13.5px] text-slate-500">
          Inspect task details, status progress, and assignment metadata
        </p>
      </div>

      {actionError && (
        <div
          role="alert"
          className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
        >
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError('')}
            className="font-semibold text-rose-800 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <TaskDetailView
        task={task}
        error={error}
        isLoading={isLoading}
        currentUser={currentUser}
        isUpdatingStatus={isUpdatingStatus}
        onBack={() => navigate(-1)}
        onUpdateStatus={handleUpdateStatus}
        onEditTask={() => setEditOpen(true)}
        onDeleteTask={(t) => {
          setDeleteError('')
          setDeleteTarget(t)
        }}
      />

      {editOpen && canEdit && task && (
        <TaskFormModal
          initialTask={task}
          onClose={() => setEditOpen(false)}
          onSubmitTask={handleSaveEdit}
        />
      )}

      <DeleteConfirmModal
        task={deleteTarget}
        isDeleting={isDeleting}
        error={deleteError}
        onCancel={() => {
          if (!isDeleting) setDeleteTarget(null)
        }}
        onConfirm={handleConfirmDelete}
      />
    </>
  )
}
