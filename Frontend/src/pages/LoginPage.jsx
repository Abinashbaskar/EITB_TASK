import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2, Lock } from 'lucide-react'
import { BrandLogo } from '../components/BrandLogo'
import { useAuth } from '../context/useAuth'
import { DEMO_ACCOUNTS } from '../data/tasks'
import { loginWithCredentials } from '../services/taskApi'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [authError, setAuthError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function validate() {
    const errors = {}
    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      errors.email = 'Email address is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.'
    }

    if (!password) {
      errors.password = 'Password is required.'
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.'
    }
    return errors
  }

  async function performLogin(targetEmail, targetPassword) {
    setAuthError('')
    setIsSubmitting(true)
    try {
      const user = await loginWithCredentials(targetEmail, targetPassword)
      login(user)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setAuthError(err.message || 'Unable to sign in.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errors = validate()
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return
    await performLogin(email, password)
  }

  async function handleDemoLogin(account) {
    setEmail(account.email)
    setPassword(account.password)
    setFieldErrors({})
    await performLogin(account.email, account.password)
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8f9fc] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-7 shadow-sm sm:p-8">
        <div className="flex justify-center">
          <BrandLogo />
        </div>

        <div className="mt-6 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Sign in to your workspace
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track, manage and collaborate on tasks efficiently
          </p>
        </div>

        {authError && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
          >
            {authError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: '' }))
                }
              }}
              placeholder="admin@eitb.com"
              className={`mt-1.5 h-10 w-full rounded-lg border px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                fieldErrors.email
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
              }`}
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: '' }))
                }
              }}
              placeholder="Enter your password"
              className={`mt-1.5 h-10 w-full rounded-lg border px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                fieldErrors.password
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
              }`}
            />
            {fieldErrors.password && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#4f46e5] px-4 text-sm font-medium text-white shadow-xs transition hover:bg-[#4338ca] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                <span>Sign In</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <div className="text-[11.5px] font-semibold tracking-wide text-slate-400 uppercase">
            Quick Demo Access
          </div>
          <div className="mt-2.5 grid grid-cols-1 gap-2">
            {DEMO_ACCOUNTS.map((account) => {
              const isAdmin = account.role === 'Admin'
              return (
                <button
                  key={account.email}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleDemoLogin(account)}
                  className="flex items-center justify-between rounded-lg border border-slate-200/90 bg-slate-50/70 px-3 py-2 text-left transition hover:border-indigo-200 hover:bg-indigo-50/40 disabled:opacity-60"
                >
                  <div>
                    <div className="text-xs font-semibold text-slate-800">{account.name}</div>
                    <div className="text-[11px] text-slate-500">{account.email}</div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      isAdmin
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'bg-slate-200/80 text-slate-700'
                    }`}
                  >
                    {account.role}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
