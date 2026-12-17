import { useCallback, useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate, useParams } from 'react-router-dom'
import { DeleteConfirmModal } from '../components/DeleteConfirmModal'
import { TaskDetailView } from '../components/TaskDetailView'
import { TaskFormModal } from '../components/TaskFormModal'
import {
  getApiErrorMessage,
  useDeleteTaskMutation,
  useGetTaskByIdQuery,
  useUpdateTaskMutation,
  useUpdateTaskStatusMutation,
} from '../store/apiSlice'
import { permissions, selectCurrentUser } from '../store/authSlice'

export function TaskDetailPage() {
  const { taskId } = useParams()
  const currentUser = useSelector(selectCurrentUser)
  const navigate = useNavigate()

  const normalizedId = (taskId || '').toUpperCase()
  const {
    data: task,
    isLoading,
    error,
  } = useGetTaskByIdQuery(normalizedId, { skip: !normalizedId || !currentUser })

  const [updateTask] = useUpdateTaskMutation()
  const [updateTaskStatus, { isLoading: isUpdatingStatus }] =
    useUpdateTaskStatusMutation()
  const [deleteTask, { isLoading: isDeleting, error: deleteMutationError, reset: resetDelete }] =
    useDeleteTaskMutation()

  const [actionError, setActionError] = useState('')
  const [editOpen, setEditOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const handleBack = useCallback(() => navigate(-1), [navigate])

  const handleUpdateStatus = useCallback(
    async (id, nextStatus) => {
      setActionError('')
      try {
        await updateTaskStatus({ taskId: id, status: nextStatus }).unwrap()
      } catch (err) {
        setActionError(getApiErrorMessage(err, 'Unable to update task status.'))
      }
    },
    [updateTaskStatus]
  )

  const handleSaveEdit = useCallback(
    async (payload, existingId) => {
      try {
        await updateTask({ taskId: existingId, ...payload }).unwrap()
      } catch (err) {
        throw new Error(getApiErrorMessage(err, 'Unable to save task.'))
      }
    },
    [updateTask]
  )

  const handleConfirmDelete = useCallback(
    async (id) => {
      try {
        await deleteTask(id).unwrap()
        setDeleteTarget(null)
        navigate('/dashboard', { replace: true })
      } catch {
        // Error surfaced via deleteMutationError
      }
    },
    [deleteTask, navigate]
  )

  const handleOpenEdit = useCallback(() => setEditOpen(true), [])
  const handleCloseEdit = useCallback(() => setEditOpen(false), [])
  const handleOpenDelete = useCallback(
    (t) => {
      resetDelete()
      setDeleteTarget(t)
    },
    [resetDelete]
  )
  const handleCloseDelete = useCallback(() => {
    if (!isDeleting) {
      resetDelete()
      setDeleteTarget(null)
    }
  }, [isDeleting, resetDelete])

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
        error={error ? getApiErrorMessage(error, 'Unable to load task details.') : ''}
        isLoading={isLoading}
        currentUser={currentUser}
        isUpdatingStatus={isUpdatingStatus}
        onBack={handleBack}
        onUpdateStatus={handleUpdateStatus}
        onEditTask={handleOpenEdit}
        onDeleteTask={handleOpenDelete}
      />

      {editOpen && canEdit && task && (
        <TaskFormModal
          initialTask={task}
          onClose={handleCloseEdit}
          onSubmitTask={handleSaveEdit}
        />
      )}

      <DeleteConfirmModal
        task={deleteTarget}
        isDeleting={isDeleting}
        error={
          deleteMutationError
            ? getApiErrorMessage(deleteMutationError, 'Unable to delete task.')
            : ''
        }
        onCancel={handleCloseDelete}
        onConfirm={handleConfirmDelete}
      />
    </>
  )
}
