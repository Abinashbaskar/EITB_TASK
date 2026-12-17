import { memo } from 'react'
import { ChevronDown, RefreshCw, Search } from 'lucide-react'
import { PRIORITIES, STATUSES } from '../data/tasks'

function FilterSelect({ value, onChange, children, ariaLabel }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={onChange}
        aria-label={ariaLabel}
        className="h-10 appearance-none rounded-lg border border-slate-200/90 bg-white pr-9 pl-3.5 text-[13px] font-medium text-slate-700 shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition hover:border-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
    </div>
  )
}

export const TaskFilterBar = memo(function TaskFilterBar({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  priorityFilter,
  onPriorityChange,
  sortBy,
  onSortChange,
  isLoading,
  onRefresh,
}) {
  return (
    <section className="flex flex-wrap items-center gap-3" aria-label="Task filters">
      <div className="relative min-w-[220px] flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search tasks by title..."
          className="h-10 w-full rounded-lg border border-slate-200/90 bg-white pr-3.5 pl-10 text-[13px] text-slate-800 shadow-[0_1px_2px_rgba(16,24,40,0.03)] placeholder:text-slate-400 transition hover:border-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>

      <FilterSelect
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value)}
        ariaLabel="Filter by status"
      >
        <option value="All">All Statuses</option>
        {STATUSES.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </FilterSelect>

      <FilterSelect
        value={priorityFilter}
        onChange={(e) => onPriorityChange(e.target.value)}
        ariaLabel="Filter by priority"
      >
        <option value="All">All Priorities</option>
        {PRIORITIES.map((priority) => (
          <option key={priority} value={priority}>
            {priority}
          </option>
        ))}
      </FilterSelect>

      <FilterSelect
        value={sortBy}
        onChange={(e) => onSortChange(e.target.value)}
        ariaLabel="Sort tasks"
      >
        <option value="dueDate">Sort by: Due Date</option>
        <option value="createdAt">Sort by: Created Date</option>
        <option value="priority">Sort by: Priority</option>
        <option value="title">Sort by: Title</option>
      </FilterSelect>

      <button
        type="button"
        onClick={onRefresh}
        disabled={isLoading}
        title="Refresh tasks & reset filters"
        aria-label="Refresh tasks and reset filters"
        className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200/90 bg-white text-slate-600 shadow-[0_1px_2px_rgba(16,24,40,0.03)] transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60"
      >
        <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
      </button>
    </section>
  )
})
