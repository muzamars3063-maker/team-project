import { useParams } from 'react-router-dom'

export default function Category() {
  const { slug } = useParams()

  return (
    <section className="mx-auto max-w-7xl px-4 py-16">
      <p className="text-sm font-medium uppercase tracking-wide text-indigo-600">Kategoriya</p>
      <h1 className="mt-1 text-3xl font-bold text-slate-900">{slug ?? 'Category'}</h1>
      <p className="mt-2 max-w-xl text-slate-500">
        Bu sahifa <span className="font-semibold">Asadbek</span> tomonidan to'ldiriladi.
        Hozircha bo'sh shablon.
      </p>
    </section>
  )
}
