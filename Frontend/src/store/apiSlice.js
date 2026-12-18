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

const STATUS_STAT_KEY = {
  Pending: 'pending',
  'In Progress': 'inProgress',
  Completed: 'completed',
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
      async onQueryStarted({ taskId, status }, { dispatch, getState, queryFulfilled }) {
        const state = getState()
        const cachedEntries = apiSlice.util.selectInvalidatedBy(state, [
          { type: 'Task', id: taskId },
          { type: 'Task', id: 'LIST' },
          'Stats',
        ])

        let previousStatus = null
        for (const entry of cachedEntries) {
          if (entry.endpointName === 'getTaskById') {
            const detailData = apiSlice.endpoints.getTaskById.select(entry.originalArgs)(state)?.data
            if (detailData?.status) {
              previousStatus = detailData.status
              break
            }
          }
          if (entry.endpointName === 'getTasks') {
            const listData = apiSlice.endpoints.getTasks.select(entry.originalArgs)(state)?.data
            const found = listData?.data?.find((t) => t.id === taskId)
            if (found?.status) {
              previousStatus = found.status
              break
            }
          }
        }

        const patches = []

        for (const entry of cachedEntries) {
          if (entry.endpointName === 'getTasks') {
            const args = entry.originalArgs
            patches.push(
              dispatch(
                apiSlice.util.updateQueryData('getTasks', args, (draft) => {
                  const idx = draft.data.findIndex((t) => t.id === taskId)
                  if (idx === -1) return
                  if (args?.status && args.status !== 'All' && args.status !== status) {
                    draft.data.splice(idx, 1)
                    if (draft.pagination) {
                      draft.pagination.total = Math.max(0, draft.pagination.total - 1)
                    }
                  } else {
                    draft.data[idx].status = status
                  }
                })
              )
            )
          } else if (entry.endpointName === 'getTaskById') {
            patches.push(
              dispatch(
                apiSlice.util.updateQueryData('getTaskById', entry.originalArgs, (draft) => {
                  if (draft) {
                    draft.status = status
                  }
                })
              )
            )
          } else if (
            entry.endpointName === 'getDashboardStats' &&
            previousStatus &&
            previousStatus !== status
          ) {
            const oldKey = STATUS_STAT_KEY[previousStatus]
            const newKey = STATUS_STAT_KEY[status]
            patches.push(
              dispatch(
                apiSlice.util.updateQueryData(
                  'getDashboardStats',
                  entry.originalArgs,
                  (draft) => {
                    if (oldKey && typeof draft[oldKey] === 'number') {
                      draft[oldKey] = Math.max(0, draft[oldKey] - 1)
                    }
                    if (newKey && typeof draft[newKey] === 'number') {
                      draft[newKey] += 1
                    }
                  }
                )
              )
            )
          }
        }

        try {
          const { data: updatedTask } = await queryFulfilled
          for (const entry of cachedEntries) {
            if (entry.endpointName === 'getTasks') {
              dispatch(
                apiSlice.util.updateQueryData('getTasks', entry.originalArgs, (draft) => {
                  const idx = draft.data.findIndex((t) => t.id === taskId)
                  if (idx !== -1) {
                    draft.data[idx] = updatedTask
                  }
                })
              )
            } else if (entry.endpointName === 'getTaskById') {
              dispatch(
                apiSlice.util.updateQueryData('getTaskById', entry.originalArgs, () => updatedTask)
              )
            }
          }
        } catch {
          patches.forEach((patch) => patch.undo())
        }
      },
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
