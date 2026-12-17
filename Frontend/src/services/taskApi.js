
const API_BASE = (
  import.meta.env.VITE_API_URL || 'https://eitb-task.onrender.com/api'
).replace(/\/+$/, '')

const TOKEN_STORAGE_KEY = 'eitb_token_v1'
const USER_STORAGE_KEY = 'eitb_user_v1'

function createApiError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || null
  } catch {
    return null
  }
}

export function getSavedSession() {
  try {
    const token = getStoredToken()
    const rawUser = localStorage.getItem(USER_STORAGE_KEY)

    if (!token || !rawUser) return null

    return JSON.parse(rawUser)
  } catch {
    return null
  }
}

function saveSession(token, user) {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, token)
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
  } catch {
    throw createApiError(0, 'Unable to save login session.')
  }
}

export function logoutSession() {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    localStorage.removeItem(USER_STORAGE_KEY)
  } catch {
    return null
  }
}

async function apiRequest(
  path,
  { method = 'GET', body, auth = true } = {}
) {
  const headers = {
    'Content-Type': 'application/json',
  }

  if (auth) {
    const token = getStoredToken()

    if (!token) {
      throw createApiError(
        401,
        'Authentication required. Please sign in.'
      )
    }

    headers.Authorization = `Bearer ${token}`
  }

  let response

  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      ...(body !== undefined
        ? { body: JSON.stringify(body) }
        : {}),
    })
  } catch {
    throw createApiError(
      0,
      'Unable to connect to the backend. Please check your internet connection or backend availability.'
    )
  }

  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    const message =
      payload?.error?.message ||
      payload?.message ||
      `Request failed with status ${response.status}`

    throw createApiError(response.status, message)
  }

  if (!payload) {
    throw createApiError(
      response.status,
      'Invalid response received from the server.'
    )
  }

  return payload
}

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

export async function loginWithCredentials(email, password) {
  const res = await apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
    auth: false,
  })

  const token = res.data?.token
  const user = res.data?.user

  if (!token || !user) {
    throw createApiError(
      500,
      'Invalid login response. Expected token and user.'
    )
  }

  saveSession(token, user)

  return user
}

export async function fetchCurrentUserApi() {
  const res = await apiRequest('/auth/me')

  const user = res.data?.user
  const token = getStoredToken()

  if (token && user) {
    saveSession(token, user)
  }

  return user
}

export async function fetchUsersApi() {
  const res = await apiRequest('/users')
  return res.data
}

export async function fetchTasksApi(
  _user,
  {
    search = '',
    status = 'All',
    priority = 'All',
    sortBy = 'dueDate',
    page = 1,
    limit = 9,
    onlyOwn = false,
  } = {}
) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    sortBy,
  })

  if (search.trim()) params.set('search', search.trim())
  if (status && status !== 'All') params.set('status', status)
  if (priority && priority !== 'All') params.set('priority', priority)
  if (onlyOwn) params.set('onlyOwn', 'true')

  const res = await apiRequest(`/tasks?${params.toString()}`)

  return {
    data: res.data,
    pagination: res.pagination,
  }
}

export async function fetchDashboardStatsApi(
  _user,
  { onlyOwn = false } = {}
) {
  const query = onlyOwn ? '?onlyOwn=true' : ''
  const res = await apiRequest(`/dashboard/stats${query}`)

  return res.data
}

export async function fetchTaskByIdApi(_user, taskId) {
  const res = await apiRequest(
    `/tasks/${encodeURIComponent(taskId)}`
  )

  return res.data
}

export async function createTaskApi(_user, payload) {
  const res = await apiRequest('/tasks', {
    method: 'POST',
    body: payload,
  })

  return res.data
}

export async function updateTaskApi(_user, taskId, updates) {
  const keys = Object.keys(updates || {})
  const isStatusOnly = keys.length === 1 && keys[0] === 'status'

  if (isStatusOnly) {
    const res = await apiRequest(
      `/tasks/${encodeURIComponent(taskId)}/status`,
      {
        method: 'PATCH',
        body: { status: updates.status },
      }
    )

    return res.data
  }

  const res = await apiRequest(
    `/tasks/${encodeURIComponent(taskId)}`,
    {
      method: 'PUT',
      body: updates,
    }
  )

  return res.data
}

export async function deleteTaskApi(_user, taskId) {
  const res = await apiRequest(
    `/tasks/${encodeURIComponent(taskId)}`,
    {
      method: 'DELETE',
    }
  )

  return res.data
}
