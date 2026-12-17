import { useSelector } from 'react-redux'
import { permissions, selectCurrentUser } from '../store/authSlice'

export function SettingsPage() {
  const currentUser = useSelector(selectCurrentUser)
  const isAdmin = permissions.canAccessAllTasks(currentUser)

  return (
    <>
      <div>
        <h1 className="text-[26px] font-bold tracking-tight text-slate-900 sm:text-[28px]">
          Settings
        </h1>
        <p className="mt-0.5 text-[13.5px] text-slate-500">
          Review workspace preferences and role permissions
        </p>
      </div>

      <section className="max-w-2xl rounded-xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
        <h2 className="text-base font-semibold text-slate-900">Account & Role Settings</h2>
        <p className="mt-1 text-sm text-slate-500">
          Review your signed-in profile and active role permissions.
        </p>
        <div className="mt-5 space-y-4 border-t border-slate-100 pt-5 text-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-slate-800">Signed-in User</div>
              <div className="text-xs text-slate-500">{currentUser.email}</div>
            </div>
            <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700">
              {currentUser.name}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-slate-800">Role & Permissions</div>
              <div className="text-xs text-slate-500">
                {isAdmin
                  ? 'Full access to create, assign, edit, delete, and view all tasks'
                  : 'View assigned tasks only and update status on assigned tasks'}
              </div>
            </div>
            <span
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                isAdmin
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {currentUser.role}
            </span>
          </div>
        </div>
      </section>
    </>
  )
}
