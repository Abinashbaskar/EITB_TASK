import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { permissions } from '../services/taskApi'

export function ProtectedRoute() {
  const { currentUser } = useAuth()
  if (!currentUser) {
    return <Navigate to="/login" replace />
  }
  return <Outlet />
}

export function PublicOnlyRoute() {
  const { currentUser } = useAuth()
  if (currentUser) {
    return <Navigate to="/dashboard" replace />
  }
  return <Outlet />
}

export function AdminRoute() {
  const { currentUser } = useAuth()
  if (!currentUser) {
    return <Navigate to="/login" replace />
  }
  if (!permissions.canAccessAllTasks(currentUser)) {
    return <Navigate to="/dashboard" replace />
  }
  return <Outlet />
}
