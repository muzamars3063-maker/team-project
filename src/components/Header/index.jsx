import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useCart } from '../../context/CartContext.jsx'
import { useWishlist } from '../../context/WishlistContext.jsx'

export default function Header() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const { itemCount } = useCart()
  const { wishlistCount } = useWishlist()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    setMobileOpen(false)
    navigate('/')
  }

  const navClass = ({ isActive }) =>
    `rounded-lg px-2.5 py-1.5 transition hover:text-[#2A254B] ${
      isActive ? 'bg-amber-100 font-semibold text-[#2A254B]' : 'text-slate-600'
    }`

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2 text-xl font-bold tracking-tight text-[#2A254B]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2A254B] text-sm font-bold text-[#FEF3C7]">
            A
          </span>
          <span>Avion</span>
        </Link>

        {/* Desktop navigatsiya */}
        <nav className="hidden items-center gap-3 text-sm font-medium md:flex">
          <NavLink to="/products" className={navClass}>
            Mahsulotlar
          </NavLink>
          <NavLink to="/search" className={navClass}>
            Qidiruv
          </NavLink>
          <NavLink to="/wishlist" className={navClass}>
            <span className="inline-flex items-center gap-1.5">
              <span>Sevimlilar</span>
              {wishlistCount > 0 && (
                <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">
                  {wishlistCount}
                </span>
              )}
            </span>
          </NavLink>
          <NavLink to="/cart" className={navClass}>
            <span className="inline-flex items-center gap-1.5">
              <span>Savat</span>
              {itemCount > 0 && (
                <span className="rounded-full bg-[#2A254B] px-2 py-0.5 text-xs font-semibold text-white">
                  {itemCount}
                </span>
              )}
            </span>
          </NavLink>

          {isAuthenticated ? (
            <div className="ml-2 flex items-center gap-2.5">
              <NavLink
                to="/profile"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-800 hover:border-[#2A254B]"
              >
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="h-5 w-5 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#2A254B] text-[10px] font-bold text-[#FEF3C7]">
                    {(user?.name || 'U').charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="max-w-[110px] truncate">{user?.name || 'Profil'}</span>
              </NavLink>

              {isAdmin && (
                <Link
                  to="/admin"
                  className="rounded-xl bg-[#2A254B] px-3 py-1.5 text-xs font-semibold text-[#FEF3C7] hover:bg-[#3b3469]"
                >
                  Admin
                </Link>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-600"
              >
                Chiqish
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="ml-2 rounded-xl bg-[#2A254B] px-4 py-1.5 text-sm font-medium text-white hover:bg-[#3b3469]"
            >
              Kirish
            </Link>
          )}
        </nav>

        {/* Mobil tugmalar */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            to="/wishlist"
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-[#2A254B]"
          >
            ♥ {wishlistCount}
          </Link>
          <Link
            to="/cart"
            className="rounded-xl bg-[#2A254B] px-2.5 py-1.5 text-xs font-semibold text-white"
          >
            Savat ({itemCount})
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Menyuni ochish"
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700"
          >
            {mobileOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1.5 text-sm font-medium">
            <NavLink to="/products" onClick={() => setMobileOpen(false)} className={navClass}>
              Mahsulotlar
            </NavLink>
            <NavLink to="/search" onClick={() => setMobileOpen(false)} className={navClass}>
              Qidiruv
            </NavLink>
            <NavLink to="/wishlist" onClick={() => setMobileOpen(false)} className={navClass}>
              Sevimlilar ({wishlistCount})
            </NavLink>
            <NavLink to="/cart" onClick={() => setMobileOpen(false)} className={navClass}>
              Savat ({itemCount})
            </NavLink>
            <NavLink to="/about" onClick={() => setMobileOpen(false)} className={navClass}>
              Biz haqimizda
            </NavLink>
            <NavLink to="/contact" onClick={() => setMobileOpen(false)} className={navClass}>
              Aloqa
            </NavLink>

            {isAuthenticated ? (
              <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-[#2A254B]"
                >
                  Profil ({user?.name})
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl bg-[#2A254B] px-3 py-2 text-xs font-semibold text-[#FEF3C7]"
                  >
                    Admin panel
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
                >
                  Chiqish
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="mt-2 rounded-xl bg-[#2A254B] px-4 py-2 text-center text-sm font-semibold text-white"
              >
                Kirish / Ro‘yxatdan o‘tish
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
