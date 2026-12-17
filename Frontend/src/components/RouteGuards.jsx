import { useSelector } from 'react-redux'
import { Navigate, Outlet } from 'react-router-dom'
import { useGetMeQuery } from '../store/apiSlice'
import {
  permissions,
  selectAuthToken,
  selectCurrentUser,
} from '../store/authSlice'

export function ProtectedRoute() {
  const currentUser = useSelector(selectCurrentUser)
  const token = useSelector(selectAuthToken)

  useGetMeQuery(undefined, { skip: !token })

  if (!currentUser || !token) {
    return <Navigate to="/login" replace />
  }
  return <Outlet />
}

export function PublicOnlyRoute() {
  const currentUser = useSelector(selectCurrentUser)
  const token = useSelector(selectAuthToken)

  if (currentUser && token) {
    return <Navigate to="/dashboard" replace />
  }
  return <Outlet />
}

export function AdminRoute() {
  const currentUser = useSelector(selectCurrentUser)
  if (!currentUser) {
    return <Navigate to="/login" replace />
  }
  if (!permissions.canAccessAllTasks(currentUser)) {
    return <Navigate to="/dashboard" replace />
  }
  return <Outlet />
}
