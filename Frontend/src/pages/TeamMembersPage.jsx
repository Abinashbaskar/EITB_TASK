import { Loader2 } from 'lucide-react'
import { MemberAvatar } from '../components/MemberAvatar'
import { getApiErrorMessage, useGetUsersQuery } from '../store/apiSlice'

export function TeamMembersPage() {
  const { data: members = [], isLoading, error } = useGetUsersQuery()

  return (
    <>
      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-slate-900 sm:text-[28px]">
          Team Members
        </h1>
        <p className="mt-0.5 text-[13.5px] text-slate-500">
          Collaborators and active workload across your workspace
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-xs font-medium text-indigo-600">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading team members...</span>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {getApiErrorMessage(error, 'Failed to load team members.')}
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
            >
              <div className="flex items-center gap-3">
                <MemberAvatar member={member} size="lg" />
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">{member.name}</h3>
                  <p className="text-xs text-slate-500">
                    {member.email} · {member.role}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-600">
                {member.taskCount ?? 0} tasks
              </span>
            </div>
          ))}
        </section>
      )}
    </>
  )
}
