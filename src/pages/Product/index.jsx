import { useParams } from 'react-router-dom'

export default function Product() {
  const { id } = useParams()

  return (
    <section className="mx-auto max-w-7xl px-4 py-16">
      <p className="text-sm font-medium uppercase tracking-wide text-indigo-600">Mahsulot</p>
      <h1 className="mt-1 text-3xl font-bold text-slate-900">Mahsulot #{id ?? '—'}</h1>
      <p className="mt-2 max-w-xl text-slate-500">
        Bu sahifa <span className="font-semibold">Ibrohim</span> tomonidan to'ldiriladi.
        Hozircha bo'sh shablon.
      </p>
    </section>
  )
}
