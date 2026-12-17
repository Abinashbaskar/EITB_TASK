import { memo, useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Bell, ChevronDown, ChevronRight, LogOut, Menu } from 'lucide-react'
import { apiSlice } from '../store/apiSlice'
import { clearCredentials, selectCurrentUser } from '../store/authSlice'

const ROUTE_BREADCRUMBS = {
  '/dashboard': 'Task Management',
  '/my-tasks': 'My Tasks',
  '/all-tasks': 'All Tasks',
  '/team-members': 'Team Members',
  '/settings': 'Settings',
}

export const Header = memo(function Header({ onOpenMobile }) {
  const currentUser = useSelector(selectCurrentUser)
  const dispatch = useDispatch()
  const location = useLocation()
  const { taskId } = useParams()

  const [showNotifications, setShowNotifications] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    function handleOutsideClick(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowNotifications(false)
        setShowUserMenu(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  function handleLogout() {
    dispatch(clearCredentials())
    dispatch(apiSlice.util.resetApiState())
  }

  const breadcrumbLabel = ROUTE_BREADCRUMBS[location.pathname] || 'Task Management'
  const detailBreadcrumb = taskId ? `#${taskId.toUpperCase()}` : null

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200/70 bg-white px-4 sm:px-7">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav className="flex items-center gap-2 text-[13px]" aria-label="Breadcrumb">
          <Link to="/dashboard" className="text-slate-500 hover:text-slate-800">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          {detailBreadcrumb ? (
            <>
              <Link to="/dashboard" className="text-slate-500 hover:text-slate-800">
                {breadcrumbLabel}
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-medium text-slate-800">{detailBreadcrumb}</span>
            </>
          ) : (
            <span className="font-medium text-slate-800">{breadcrumbLabel}</span>
          )}
        </nav>
      </div>

      <div className="relative flex items-center gap-3 sm:gap-4" ref={menuRef}>
        <span
          className={`hidden rounded-full px-2.5 py-0.5 text-[11px] font-semibold sm:inline-flex ${
            currentUser.role === 'Admin'
              ? 'bg-indigo-50 text-indigo-700'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          {currentUser.role}
        </span>

        <button
          type="button"
          onClick={() => {
            setShowNotifications((prev) => !prev)
            setShowUserMenu(false)
          }}
          className="relative rounded-full p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
          aria-label="Notifications"
        >
          <Bell className="h-[19px] w-[19px]" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
        </button>

        {showNotifications && (
          <div className="absolute top-11 right-12 z-30 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-xs font-semibold text-slate-900">Notifications</span>
              <button
                type="button"
                onClick={() => setShowNotifications(false)}
                className="text-[11px] font-medium text-indigo-600 hover:text-indigo-700"
              >
                Dismiss
              </button>
            </div>
            <ul className="mt-2 space-y-2 text-xs text-slate-600">
              <li className="rounded-lg bg-slate-50 p-2">
                Signed in as{' '}
                <span className="font-semibold text-slate-800">{currentUser.name}</span> (
                {currentUser.role}).
              </li>
              <li className="rounded-lg bg-slate-50 p-2">
                Task priorities and due dates are synced automatically.
              </li>
            </ul>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            setShowUserMenu((prev) => !prev)
            setShowNotifications(false)
          }}
          className="flex items-center gap-1.5 rounded-full py-1 pl-1 pr-1.5 transition hover:bg-slate-50"
          aria-label="User menu"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700 ring-1 ring-slate-200/80">
            {currentUser.initials}
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
        </button>

        {showUserMenu && (
          <div className="absolute top-11 right-0 z-30 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
            <div className="border-b border-slate-100 px-2.5 py-2">
              <div className="text-xs font-semibold text-slate-900">{currentUser.name}</div>
              <div className="text-[11px] text-slate-500">{currentUser.email}</div>
              <span
                className={`mt-1.5 inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                  currentUser.role === 'Admin'
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {currentUser.role}
              </span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-1 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-rose-600 transition hover:bg-rose-50"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </div>
    </header>
  )
})
