import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/useAuth'
import {
  createTaskApi,
  deleteTaskApi,
  fetchDashboardStatsApi,
  fetchTasksApi,
  updateTaskApi,
} from '../services/taskApi'

export function useTaskCollection({ onlyOwn = false } = {}) {
  const { currentUser, logout } = useAuth()
  const [tasks, setTasks] = useState([])
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    highPriority: 0,
  })
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 1,
  })

  const [isLoading, setIsLoading] = useState(true)
  const [fetchError, setFetchError] = useState('')
  const [actionError, setActionError] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [sortBy, setSortBy] = useState('dueDate')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(9)

  const [taskFormState, setTaskFormState] = useState({ open: false, task: null })
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const loadTasks = useCallback(async () => {
    if (!currentUser) return
    setIsLoading(true)
    setFetchError('')
    try {
      const [tasksRes, statsRes] = await Promise.all([
        fetchTasksApi(currentUser, {
          search: searchQuery,
          status: statusFilter,
          priority: priorityFilter,
          sortBy,
          page,
          limit,
          onlyOwn,
        }),
        fetchDashboardStatsApi(currentUser, { onlyOwn }),
      ])
      setTasks(tasksRes.data)
      setPagination(tasksRes.pagination)
      setStats(statsRes)
    } catch (err) {
      if (err.status === 401) {
        logout()
        return
      }
      setFetchError(err.message || 'Failed to load tasks.')
    } finally {
      setIsLoading(false)
    }
  }, [
    currentUser,
    logout,
    searchQuery,
    statusFilter,
    priorityFilter,
    sortBy,
    page,
    limit,
    onlyOwn,
  ])

  useEffect(() => {
    loadTasks()
  }, [loadTasks])

  function handleResetAndRefresh() {
    setSearchQuery('')
    setStatusFilter('All')
    setPriorityFilter('All')
    setSortBy('dueDate')
    setPage(1)
    loadTasks()
  }

  async function handleSaveTask(payload, existingId) {
    if (existingId) {
      await updateTaskApi(currentUser, existingId, payload)
    } else {
      await createTaskApi(currentUser, payload)
    }
    await loadTasks()
  }

  async function handleMoveStatus(taskId, nextStatus) {
    setActionError('')
    try {
      await updateTaskApi(currentUser, taskId, { status: nextStatus })
      await loadTasks()
    } catch (err) {
      if (err.status === 401) {
        logout()
        return
      }
      setActionError(err.message || 'Unable to update task status.')
    }
  }

  async function handleConfirmDelete(taskId) {
    setDeleteError('')
    setIsDeleting(true)
    try {
      await deleteTaskApi(currentUser, taskId)
      setDeleteTarget(null)
      await loadTasks()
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

  return {
    tasks,
    stats,
    pagination,
    isLoading,
    fetchError,
    actionError,
    setActionError,
    searchQuery,
    setSearchQuery: (val) => {
      setSearchQuery(val)
      setPage(1)
    },
    statusFilter,
    setStatusFilter: (val) => {
      setStatusFilter(val)
      setPage(1)
    },
    priorityFilter,
    setPriorityFilter: (val) => {
      setPriorityFilter(val)
      setPage(1)
    },
    sortBy,
    setSortBy: (val) => {
      setSortBy(val)
      setPage(1)
    },
    setPage,
    setLimit: (val) => {
      setLimit(val)
      setPage(1)
    },
    handleResetAndRefresh,
    handleSaveTask,
    handleMoveStatus,
    handleConfirmDelete,
    taskFormState,
    openCreateModal: () => setTaskFormState({ open: true, task: null }),
    openEditModal: (task) => setTaskFormState({ open: true, task }),
    closeFormModal: () => setTaskFormState({ open: false, task: null }),
    deleteTarget,
    openDeleteModal: (task) => {
      setDeleteError('')
      setDeleteTarget(task)
    },
    closeDeleteModal: () => {
      if (!isDeleting) setDeleteTarget(null)
    },
    isDeleting,
    deleteError,
  }
}
