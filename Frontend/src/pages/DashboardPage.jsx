import { useCallback, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { DashboardSkeleton } from '../components/DashboardSkeleton'
import { DeleteConfirmModal } from '../components/DeleteConfirmModal'
import { KpiCards } from '../components/KpiCards'
import { Pagination } from '../components/Pagination'
import { TaskCard } from '../components/TaskCard'
import { TaskFilterBar } from '../components/TaskFilterBar'
import { TaskFormModal } from '../components/TaskFormModal'
import { STATUSES } from '../data/tasks'
import { useTaskCollection } from '../hooks/useTaskCollection'
import { permissions, selectCurrentUser } from '../store/authSlice'

const COLUMN_META = {
  Pending: {
    headerBg: 'bg-[#fff6eb]',
    dotClass: 'bg-amber-400',
  },
  'In Progress': {
    headerBg: 'bg-[#eff3ff]',
    dotClass: 'bg-indigo-500',
  },
  Completed: {
    headerBg: 'bg-[#eefbf3]',
    dotClass: 'bg-emerald-500',
  },
}

export function DashboardPage() {
  const currentUser = useSelector(selectCurrentUser)
  const navigate = useNavigate()
  const [dragOverColumn, setDragOverColumn] = useState(null)

  const {
    tasks,
    stats,
    pagination,
    isLoading,
    isFetching,
    fetchError,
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
    deleteError,
  } = useTaskCollection({ onlyOwn: false, includeStats: true })

  const isAdmin = permissions.canAccessAllTasks(currentUser)
  const canCreate = permissions.canCreateTask(currentUser)

  const handleSelectTask = useCallback(
    (id) => navigate(`/tasks/${id}`),
    [navigate]
  )

  const visibleStatuses = useMemo(() => {
    if (statusFilter !== 'All') return [statusFilter]
    return STATUSES
  }, [statusFilter])

  const tasksByStatus = useMemo(() => {
    const grouped = { Pending: [], 'In Progress': [], Completed: [] }
    for (const task of tasks) {
      if (grouped[task.status]) {
        grouped[task.status].push(task)
      }
    }
    return grouped
  }, [tasks])

  function renderBoard() {
    if (
      tasks.length === 0 &&
      !searchQuery &&
      statusFilter === 'All' &&
      priorityFilter === 'All'
    ) {
      return (
        <section className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <h3 className="text-sm font-semibold text-slate-900">
            No tasks assigned yet
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {canCreate
              ? 'Create your first task using the + New Task button above.'
              : 'Tasks assigned to you by an administrator will appear here.'}
          </p>
        </section>
      )
    }

    if (tasks.length === 0) {
      return (
        <section className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <h3 className="text-sm font-semibold text-slate-900">
            No matching tasks found
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Try clearing your search term or adjusting the status and priority filters.
          </p>
          <button
            type="button"
            onClick={handleResetAndRefresh}
            className="mt-4 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Clear Filters
          </button>
        </section>
      )
    }

    return (
      <section
        className={`grid grid-cols-1 gap-5 ${
          visibleStatuses.length === 1 ? 'lg:grid-cols-1' : 'lg:grid-cols-3'
        }`}
        aria-label="Task board"
      >
        {visibleStatuses.map((status) => {
          const meta = COLUMN_META[status]
          const columnTasks = tasksByStatus[status] || []
          const isDropTarget = dragOverColumn === status

          return (
            <div
              key={status}
              onDragOver={(e) => {
                e.preventDefault()
                if (dragOverColumn !== status) setDragOverColumn(status)
              }}
              onDragLeave={() => {
                if (dragOverColumn === status) setDragOverColumn(null)
              }}
              onDrop={(e) => {
                e.preventDefault()
                const draggedId = e.dataTransfer.getData('text/plain')
                if (draggedId) handleMoveStatus(draggedId, status)
                setDragOverColumn(null)
              }}
              className={`flex flex-col overflow-hidden rounded-xl border bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition ${
                isDropTarget
                  ? 'border-indigo-400 ring-2 ring-indigo-500/20'
                  : 'border-slate-200/80'
              }`}
            >
              <div className={`${meta.headerBg} flex items-center justify-between px-4 py-3`}>
                <div className="flex items-center gap-2.5">
                  <span className={`h-2.5 w-2.5 rounded-full ${meta.dotClass}`} />
                  <h2 className="text-[14px] font-semibold text-slate-900">{status}</h2>
                </div>
                <span className="inline-flex min-w-[26px] items-center justify-center rounded-full bg-slate-200/75 px-2 py-0.5 text-[11.5px] font-semibold text-slate-700">
                  {columnTasks.length}
                </span>
              </div>

              <div className="flex flex-1 flex-col gap-3 p-3">
                {columnTasks.length === 0 ? (
                  <div className="flex min-h-[120px] items-center justify-center rounded-lg border border-dashed border-slate-200 px-4 text-center text-xs text-slate-400">
                    No {status.toLowerCase()} tasks on this page.
                  </div>
                ) : (
                  columnTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      currentUser={currentUser}
                      onSelectTask={handleSelectTask}
                      onMoveStatus={handleMoveStatus}
                      onEditTask={openEditModal}
                      onDeleteTask={openDeleteModal}
                    />
                  ))
                )}
              </div>
            </div>
          )
        })}
      </section>
    )
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-slate-900 sm:text-[28px]">
            Task Management
          </h1>
          <p className="mt-0.5 text-[13.5px] text-slate-500">
            {isAdmin
              ? 'Track, manage and collaborate on tasks efficiently'
              : `Viewing tasks assigned to ${currentUser.name}`}
          </p>
        </div>

        {canCreate && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-lg bg-[#4f46e5] px-4 py-2.5 text-[13.5px] font-medium text-white shadow-xs transition hover:bg-[#4338ca] active:scale-[0.99]"
          >
            <Plus className="h-4 w-4" />
            <span>New Task</span>
          </button>
        )}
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

      {fetchError ? (
        <section className="rounded-xl border border-rose-200 bg-white p-6 text-center shadow-xs">
          <h2 className="text-sm font-semibold text-rose-700">Unable to load tasks</h2>
          <p className="mt-1 text-xs text-slate-500">{fetchError}</p>
          <button
            type="button"
            onClick={handleResetAndRefresh}
            className="mt-4 rounded-lg bg-[#4f46e5] px-4 py-2 text-xs font-medium text-white hover:bg-[#4338ca]"
          >
            Reset & Retry
          </button>
        </section>
      ) : isLoading ? (
        <DashboardSkeleton />
      ) : (
        <>
          <KpiCards stats={stats} />
          <TaskFilterBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            priorityFilter={priorityFilter}
            onPriorityChange={setPriorityFilter}
            sortBy={sortBy}
            onSortChange={setSortBy}
            isLoading={isFetching}
            onRefresh={handleResetAndRefresh}
          />
          {renderBoard()}
          <Pagination
            page={pagination.page}
            limit={pagination.limit}
            total={pagination.total}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
            onLimitChange={setLimit}
          />
        </>
      )}

      {taskFormState.open && canCreate && (
        <TaskFormModal
          initialTask={taskFormState.task}
          onClose={closeFormModal}
          onSubmitTask={handleSaveTask}
        />
      )}

      <DeleteConfirmModal
        task={deleteTarget}
        isDeleting={isDeleting}
        error={deleteError}
        onCancel={closeDeleteModal}
        onConfirm={handleConfirmDelete}
      />
    </>
  )
}
