import { useCallback, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import {
  getApiErrorMessage,
  useCreateTaskMutation,
  useDeleteTaskMutation,
  useGetDashboardStatsQuery,
  useGetTasksQuery,
  useUpdateTaskMutation,
  useUpdateTaskStatusMutation,
} from '../store/apiSlice'
import { selectCurrentUser } from '../store/authSlice'

const DEFAULT_STATS = {
  total: 0,
  pending: 0,
  inProgress: 0,
  completed: 0,
  highPriority: 0,
}

const DEFAULT_PAGINATION = {
  page: 1,
  limit: 9,
  total: 0,
  totalPages: 1,
}

export function useTaskCollection({ onlyOwn = false, includeStats = true } = {}) {
  const currentUser = useSelector(selectCurrentUser)

  const [searchQuery, setSearchQueryState] = useState('')
  const [statusFilter, setStatusFilterState] = useState('All')
  const [priorityFilter, setPriorityFilterState] = useState('All')
  const [sortBy, setSortByState] = useState('dueDate')
  const [page, setPage] = useState(1)
  const [limit, setLimitState] = useState(9)

  const [actionError, setActionError] = useState('')
  const [taskFormState, setTaskFormState] = useState({ open: false, task: null })
  const [deleteTarget, setDeleteTarget] = useState(null)

  const queryArgs = useMemo(
    () => ({
      search: searchQuery,
      status: statusFilter,
      priority: priorityFilter,
      sortBy,
      page,
      limit,
      onlyOwn,
    }),
    [searchQuery, statusFilter, priorityFilter, sortBy, page, limit, onlyOwn]
  )

  const {
    data: tasksResult,
    isLoading: isTasksLoading,
    isFetching: isTasksFetching,
    error: tasksError,
    refetch: refetchTasks,
  } = useGetTasksQuery(queryArgs, { skip: !currentUser })

  const {
    data: statsData,
    isLoading: isStatsLoading,
    error: statsError,
    refetch: refetchStats,
  } = useGetDashboardStatsQuery(
    { onlyOwn },
    { skip: !currentUser || !includeStats }
  )

  const [createTask] = useCreateTaskMutation()
  const [updateTask] = useUpdateTaskMutation()
  const [updateTaskStatus] = useUpdateTaskStatusMutation()
  const [deleteTask, { isLoading: isDeleting, error: deleteMutationError, reset: resetDelete }] =
    useDeleteTaskMutation()

  const setSearchQuery = useCallback((val) => {
    setSearchQueryState(val)
    setPage(1)
  }, [])

  const setStatusFilter = useCallback((val) => {
    setStatusFilterState(val)
    setPage(1)
  }, [])

  const setPriorityFilter = useCallback((val) => {
    setPriorityFilterState(val)
    setPage(1)
  }, [])

  const setSortBy = useCallback((val) => {
    setSortByState(val)
    setPage(1)
  }, [])

  const setLimit = useCallback((val) => {
    setLimitState(val)
    setPage(1)
  }, [])

  const handleResetAndRefresh = useCallback(() => {
    setSearchQueryState('')
    setStatusFilterState('All')
    setPriorityFilterState('All')
    setSortByState('dueDate')
    setPage(1)
    refetchTasks()
    if (includeStats) {
      refetchStats()
    }
  }, [refetchTasks, refetchStats, includeStats])

  const handleSaveTask = useCallback(
    async (payload, existingId) => {
      try {
        if (existingId) {
          await updateTask({ taskId: existingId, ...payload }).unwrap()
        } else {
          await createTask(payload).unwrap()
        }
      } catch (err) {
        throw new Error(getApiErrorMessage(err, 'Unable to save task. Please try again.'))
      }
    },
    [createTask, updateTask]
  )

  const handleMoveStatus = useCallback(
    async (taskId, nextStatus) => {
      setActionError('')
      try {
        await updateTaskStatus({ taskId, status: nextStatus }).unwrap()
      } catch (err) {
        setActionError(getApiErrorMessage(err, 'Unable to update task status.'))
      }
    },
    [updateTaskStatus]
  )

  const handleConfirmDelete = useCallback(
    async (taskId) => {
      try {
        await deleteTask(taskId).unwrap()
        setDeleteTarget(null)
      } catch {
        // Error surfaced via deleteMutationError
      }
    },
    [deleteTask]
  )

  const openCreateModal = useCallback(() => {
    setTaskFormState({ open: true, task: null })
  }, [])

  const openEditModal = useCallback((task) => {
    setTaskFormState({ open: true, task })
  }, [])

  const closeFormModal = useCallback(() => {
    setTaskFormState({ open: false, task: null })
  }, [])

  const openDeleteModal = useCallback(
    (task) => {
      resetDelete()
      setDeleteTarget(task)
    },
    [resetDelete]
  )

  const closeDeleteModal = useCallback(() => {
    if (!isDeleting) {
      resetDelete()
      setDeleteTarget(null)
    }
  }, [isDeleting, resetDelete])

  const combinedFetchError = tasksError || statsError

  return {
    tasks: tasksResult?.data ?? [],
    stats: statsData ?? DEFAULT_STATS,
    pagination: tasksResult?.pagination ?? DEFAULT_PAGINATION,
    isLoading: isTasksLoading || (includeStats && isStatsLoading),
    isFetching: isTasksFetching,
    fetchError: combinedFetchError
      ? getApiErrorMessage(combinedFetchError, 'Failed to load tasks.')
      : '',
    actionError,
    setActionError,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    sortBy,
    setSortBy,
    setPage,
    setLimit,
    handleResetAndRefresh,
    handleSaveTask,
    handleMoveStatus,
    handleConfirmDelete,
    taskFormState,
    openCreateModal,
    openEditModal,
    closeFormModal,
    deleteTarget,
    openDeleteModal,
    closeDeleteModal,
    isDeleting,
    deleteError: deleteMutationError
      ? getApiErrorMessage(deleteMutationError, 'Unable to delete task.')
      : '',
  }
}
