import { Loader2 } from 'lucide-react'

export function DashboardSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Loading tasks">
      <div className="flex items-center gap-2 text-xs font-medium text-indigo-600">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>Loading tasks...</span>
      </div>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div
            key={idx}
            className="h-[74px] animate-pulse rounded-xl border border-slate-200/80 bg-white p-4"
          >
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-slate-100" />
              <div className="space-y-2">
                <div className="h-3 w-20 rounded bg-slate-100" />
                <div className="h-4 w-10 rounded bg-slate-200" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div
            key={idx}
            className="h-80 animate-pulse rounded-xl border border-slate-200/80 bg-white p-4"
          >
            <div className="h-8 rounded-lg bg-slate-100" />
            <div className="mt-4 space-y-3">
              <div className="h-24 rounded-xl bg-slate-100" />
              <div className="h-24 rounded-xl bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
