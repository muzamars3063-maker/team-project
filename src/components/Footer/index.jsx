import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <p>&copy; {new Date().getFullYear()} Avion. Barcha huquqlar himoyalangan.</p>
        <nav className="flex gap-4">
          <Link to="/about" className="hover:text-slate-900">Biz haqimizda</Link>
          <Link to="/contact" className="hover:text-slate-900">Aloqa</Link>
          <Link to="/landing" className="hover:text-slate-900">Landing</Link>
        </nav>
      </div>
    </footer>
  )
}
