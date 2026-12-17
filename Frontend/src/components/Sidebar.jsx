import { memo } from 'react'
import { useSelector } from 'react-redux'
import { NavLink } from 'react-router-dom'
import { CheckCircle2, Home, Info, List, Settings, Users, X } from 'lucide-react'
import { permissions, selectCurrentUser } from '../store/authSlice'
import { BrandLogo } from './BrandLogo'

export const Sidebar = memo(function Sidebar({ onOpenSupport, mobileOpen, onCloseMobile }) {
  const currentUser = useSelector(selectCurrentUser)
  const isAdmin = permissions.canAccessAllTasks(currentUser)

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: Home },
    { to: '/my-tasks', label: 'My Tasks', icon: CheckCircle2 },
    ...(isAdmin
      ? [
          { to: '/all-tasks', label: 'All Tasks', icon: List },
          { to: '/team-members', label: 'Team Members', icon: Users },
        ]
      : []),
    { to: '/settings', label: 'Settings', icon: Settings },
  ]

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-3.5 py-5">
      <div>
        <div className="relative flex items-center justify-center px-1.5">
          <BrandLogo />
          <button
            type="button"
            onClick={onCloseMobile}
            className="absolute top-0 right-0 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-8 space-y-1" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13.5px] transition-colors ${
                    isActive
                      ? 'bg-[#eceeff] font-medium text-[#4f46e5]'
                      : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`h-[17px] w-[17px] shrink-0 ${
                        isActive ? 'text-[#4f46e5]' : 'text-slate-500'
                      }`}
                    />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>
      </div>

      <div className="rounded-xl border border-slate-200/80 bg-[#f8f9fc] p-3.5">
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#4f46e5] text-white">
          <Info className="h-3.5 w-3.5" />
        </div>
        <h3 className="mt-2.5 text-[13px] font-semibold text-slate-900">Need help?</h3>
        <p className="mt-1 text-[12px] leading-relaxed text-slate-500">
          Contact your administrator for support.
        </p>
        <button
          type="button"
          onClick={onOpenSupport}
          className="mt-3 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12.5px] font-medium text-slate-700 shadow-2xs transition hover:bg-slate-50"
        >
          Get Support
        </button>
      </div>
    </div>
  )

  return (
    <>
      <aside className="hidden w-[235px] shrink-0 border-r border-slate-200/80 bg-white lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[250px] max-w-[80vw] border-r border-slate-200 bg-white shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  )
})
