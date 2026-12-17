import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { clearCredentials, setCredentials, updateUser } from './authSlice'

const API_BASE = import.meta.env.VITE_API_URL || '/api'

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE,
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth.token
    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }
    return headers
  },
})

async function baseQueryWithReauth(args, api, extraOptions) {
  const result = await rawBaseQuery(args, api, extraOptions)
  if (result.error && result.error.status === 401) {
    api.dispatch(clearCredentials())
    api.dispatch(apiSlice.util.resetApiState())
  }
  return result
}

export function getApiErrorMessage(error, fallback = 'Something went wrong.') {
  if (!error) return fallback
  if (typeof error === 'string') return error
  if (error.data?.error?.message) return error.data.error.message
  if (error.data?.message) return error.data.message
  if (error.status === 'FETCH_ERROR') {
    return 'Unable to reach the server. Please make sure the backend is running on port 5000.'
  }
  return error.error || error.message || fallback
}

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Task', 'Stats', 'User'],
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      transformResponse: (response) => response.data,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          dispatch(setCredentials({ token: data.token, user: data.user }))
        } catch {
          // Error handled by component state
        }
      },
    }),

    getMe: builder.query({
      query: () => '/auth/me',
      transformResponse: (response) => response.data.user,
      providesTags: ['User'],
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          dispatch(updateUser(data))
        } catch {
          // Handled in baseQueryWithReauth
        }
      },
    }),

    getUsers: builder.query({
      query: () => '/users',
      transformResponse: (response) => response.data,
      providesTags: ['User'],
    }),

    getTasks: builder.query({
      query: ({
        search = '',
        status = 'All',
        priority = 'All',
        sortBy = 'dueDate',
        page = 1,
        limit = 9,
        onlyOwn = false,
      } = {}) => {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
          sortBy,
        })
        if (search.trim()) params.set('search', search.trim())
        if (status && status !== 'All') params.set('status', status)
        if (priority && priority !== 'All') params.set('priority', priority)
        if (onlyOwn) params.set('onlyOwn', 'true')
        return `/tasks?${params.toString()}`
      },
      transformResponse: (response) => ({
        data: response.data,
        pagination: response.pagination,
      }),
      providesTags: (result) =>
        result?.data
          ? [
              ...result.data.map((task) => ({ type: 'Task', id: task.id })),
              { type: 'Task', id: 'LIST' },
            ]
          : [{ type: 'Task', id: 'LIST' }],
    }),

    getDashboardStats: builder.query({
      query: ({ onlyOwn = false } = {}) =>
        onlyOwn ? '/dashboard/stats?onlyOwn=true' : '/dashboard/stats',
      transformResponse: (response) => response.data,
      providesTags: ['Stats'],
    }),

    getTaskById: builder.query({
      query: (taskId) => `/tasks/${encodeURIComponent(taskId)}`,
      transformResponse: (response) => response.data,
      providesTags: (_result, _error, taskId) => [{ type: 'Task', id: taskId }],
    }),

    createTask: builder.mutation({
      query: (payload) => ({
        url: '/tasks',
        method: 'POST',
        body: payload,
      }),
      transformResponse: (response) => response.data,
      invalidatesTags: [{ type: 'Task', id: 'LIST' }, 'Stats', 'User'],
    }),

    updateTask: builder.mutation({
      query: ({ taskId, ...updates }) => ({
        url: `/tasks/${encodeURIComponent(taskId)}`,
        method: 'PUT',
        body: updates,
      }),
      transformResponse: (response) => response.data,
      invalidatesTags: (_result, _error, { taskId }) => [
        { type: 'Task', id: taskId },
        { type: 'Task', id: 'LIST' },
        'Stats',
        'User',
      ],
    }),

    updateTaskStatus: builder.mutation({
      query: ({ taskId, status }) => ({
        url: `/tasks/${encodeURIComponent(taskId)}/status`,
        method: 'PATCH',
        body: { status },
      }),
      transformResponse: (response) => response.data,
      invalidatesTags: (_result, _error, { taskId }) => [
        { type: 'Task', id: taskId },
        { type: 'Task', id: 'LIST' },
        'Stats',
      ],
    }),

    deleteTask: builder.mutation({
      query: (taskId) => ({
        url: `/tasks/${encodeURIComponent(taskId)}`,
        method: 'DELETE',
      }),
      transformResponse: (response) => response.data,
      invalidatesTags: (_result, _error, taskId) => [
        { type: 'Task', id: taskId },
        { type: 'Task', id: 'LIST' },
        'Stats',
        'User',
      ],
    }),
  }),
})

export const {
  useLoginMutation,
  useGetMeQuery,
  useGetUsersQuery,
  useGetTasksQuery,
  useGetDashboardStatsQuery,
  useGetTaskByIdQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useUpdateTaskStatusMutation,
  useDeleteTaskMutation,
} = apiSlice
