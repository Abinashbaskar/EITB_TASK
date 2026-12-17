import { useCallback } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { DashboardSkeleton } from '../components/DashboardSkeleton'
import { DeleteConfirmModal } from '../components/DeleteConfirmModal'
import { KpiCards } from '../components/KpiCards'
import { Pagination } from '../components/Pagination'
import { TaskFilterBar } from '../components/TaskFilterBar'
import { TaskFormModal } from '../components/TaskFormModal'
import { TaskListView } from '../components/TaskListView'
import { useTaskCollection } from '../hooks/useTaskCollection'
import { permissions, selectCurrentUser } from '../store/authSlice'

export function MyTasksPage() {
  const currentUser = useSelector(selectCurrentUser)
  const navigate = useNavigate()
  const canCreate = permissions.canCreateTask(currentUser)

  const handleSelectTask = useCallback(
    (id) => navigate(`/tasks/${id}`),
    [navigate]
  )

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
  } = useTaskCollection({ onlyOwn: true, includeStats: true })

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-bold tracking-tight text-slate-900 sm:text-[28px]">
            My Tasks
          </h1>
          <p className="mt-0.5 text-[13.5px] text-slate-500">
            Tasks assigned to {currentUser.name} ({currentUser.initials})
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
          <TaskListView
            tasks={tasks}
            currentUser={currentUser}
            onSelectTask={handleSelectTask}
            onUpdateStatus={handleMoveStatus}
            onEditTask={openEditModal}
            onDeleteTask={openDeleteModal}
            onResetFilters={handleResetAndRefresh}
          />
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
