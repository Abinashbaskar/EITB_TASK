import { memo } from 'react'
import { AlertCircle, Check, CheckCircle2, Clock, Play } from 'lucide-react'

export const KpiCards = memo(function KpiCards({ stats }) {
  const items = [
    {
      label: 'Total Tasks',
      value: stats.total,
      icon: CheckCircle2,
      boxClass: 'bg-blue-100/90 text-blue-500',
    },
    {
      label: 'Pending',
      value: stats.pending,
      icon: Clock,
      boxClass: 'bg-amber-100/80 text-amber-600',
    },
    {
      label: 'In Progress',
      value: stats.inProgress,
      icon: Play,
      boxClass: 'bg-indigo-100/90 text-indigo-600',
    },
    {
      label: 'Completed',
      value: stats.completed,
      icon: Check,
      boxClass: 'bg-emerald-100/90 text-emerald-500',
    },
    {
      label: 'High Priority',
      value: stats.highPriority,
      icon: AlertCircle,
      boxClass: 'bg-rose-100/90 text-rose-500',
    },
  ]

  return (
    <section
      className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5"
      aria-label="Task summary"
    >
      {items.map((item) => {
        const Icon = item.icon
        return (
          <div
            key={item.label}
            className="flex items-center gap-3.5 rounded-xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
          >
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.boxClass}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[12.5px] font-medium text-slate-500">
                {item.label}
              </div>
              <div className="mt-1 text-[22px] font-bold leading-none tracking-tight text-slate-900">
                {item.value}
              </div>
            </div>
          </div>
        )
      })}
    </section>
  )
})
