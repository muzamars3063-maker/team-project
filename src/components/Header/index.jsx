import { Link } from 'react-router-dom'

export default function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link to="/" className="text-xl font-bold tracking-tight text-slate-900">
          Avion
        </Link>

        <nav className="flex items-center gap-5 text-sm font-medium text-slate-600">
          <Link to="/products" className="hover:text-slate-900">Mahsulotlar</Link>
          <Link to="/search" className="hover:text-slate-900">Qidiruv</Link>
          <Link to="/wishlist" className="hover:text-slate-900">Wishlist</Link>
          <Link to="/cart" className="hover:text-slate-900">Savat</Link>
          <Link to="/profile" className="hover:text-slate-900">Profil</Link>
          <Link to="/admin" className="rounded-md bg-slate-900 px-3 py-1.5 text-white hover:bg-slate-700">
            Admin
          </Link>
        </nav>
      </div>
    </header>
  )
}
