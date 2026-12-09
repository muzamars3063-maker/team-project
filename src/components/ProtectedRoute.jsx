import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, isAdmin } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace state={{ from: location }} />
  }

  if (requireAdmin && !isAdmin) {
    return (
      <section className="mx-auto max-w-xl px-4 py-24 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#2A254B]">
            Ruxsat cheklangan
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            Bu bo‘lim faqat administratorlar uchun
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Admin panelga kirish uchun administrator hisobi bilan tizimga kiring.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Bosh sahifa
            </Link>
            <Link
              to="/profile"
              className="rounded-xl bg-[#2A254B] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#3b3469]"
            >
              Profilga o‘tish
            </Link>
          </div>
        </div>
      </section>
    )
  }

  return children
}

export default ProtectedRoute
