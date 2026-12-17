import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { X } from 'lucide-react'
import { Header } from './Header'
import { Sidebar } from './Sidebar'

export function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [showSupportModal, setShowSupportModal] = useState(false)

  return (
    <div className="flex min-h-screen bg-[#f8f9fc] text-slate-900">
      <Sidebar
        onOpenSupport={() => setShowSupportModal(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header onOpenMobile={() => setMobileMenuOpen(true)} />

        <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-5 px-4 py-6 sm:px-7">
          <Outlet />
        </main>
      </div>

      {showSupportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]">
          <div
            className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="support-modal-title"
          >
            <div className="flex items-center justify-between">
              <h2 id="support-modal-title" className="text-base font-bold text-slate-900">
                Administrator Support
              </h2>
              <button
                type="button"
                onClick={() => setShowSupportModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Close support dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Need access changes or help with a task? Reach out to your workspace administrator at{' '}
              <span className="font-medium text-indigo-600">admin@eitb.com</span>.
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowSupportModal(false)}
                className="rounded-lg bg-[#4f46e5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338ca]"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
