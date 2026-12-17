import { createSlice } from '@reduxjs/toolkit'

const TOKEN_STORAGE_KEY = 'eitb_token_v1'
const USER_STORAGE_KEY = 'eitb_user_v1'

function readInitialAuth() {
  try {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY) || null
    const rawUser = localStorage.getItem(USER_STORAGE_KEY)
    const user = token && rawUser ? JSON.parse(rawUser) : null
    return { token: user ? token : null, user }
  } catch {
    return { token: null, user: null }
  }
}

const authSlice = createSlice({
  name: 'auth',
  initialState: readInitialAuth,
  reducers: {
    setCredentials(state, action) {
      const { token, user } = action.payload
      state.token = token
      state.user = user
      try {
        localStorage.setItem(TOKEN_STORAGE_KEY, token)
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
      } catch {
        // Ignore storage quota errors
      }
    },
    updateUser(state, action) {
      state.user = action.payload
      try {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(action.payload))
      } catch {
        // Ignore storage quota errors
      }
    },
    clearCredentials(state) {
      state.token = null
      state.user = null
      try {
        localStorage.removeItem(TOKEN_STORAGE_KEY)
        localStorage.removeItem(USER_STORAGE_KEY)
      } catch {
        // Ignore storage errors
      }
    },
  },
})

export const { setCredentials, updateUser, clearCredentials } = authSlice.actions
export const selectCurrentUser = (state) => state.auth.user
export const selectAuthToken = (state) => state.auth.token

export const permissions = {
  canCreateTask: (user) => user?.role === 'Admin',
  canAssignTask: (user) => user?.role === 'Admin',
  canEditTask: (user) => user?.role === 'Admin',
  canDeleteTask: (user) => user?.role === 'Admin',
  canAccessAllTasks: (user) => user?.role === 'Admin',
  canViewTask: (user, task) => {
    if (!user || !task) return false
    if (user.role === 'Admin') return true
    return Number(task.assignedTo) === Number(user.id)
  },
  canUpdateTaskStatus: (user, task) => {
    if (!user || !task) return false
    if (user.role === 'Admin') return true
    return Number(task.assignedTo) === Number(user.id)
  },
}

export default authSlice.reducer
