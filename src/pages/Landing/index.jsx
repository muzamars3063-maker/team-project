import { Link } from 'react-router-dom'

export default function Landing() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="rounded-2xl bg-[#2A254B] p-8 text-white md:p-14">
        <span className="inline-block rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-semibold text-[#2A254B]">
          Avion Platformasi
        </span>
        <h1 className="mt-4 max-w-2xl text-3xl font-bold leading-tight md:text-5xl">
          Qulay xaridlar, sevimli mahsulotlar va oson boshqaruv
        </h1>
        <p className="mt-4 max-w-xl text-sm text-purple-100/80 md:text-base">
          Mahsulotlarni ko‘ring, yurakcha orqali sevimlilarga saqlang, savatda buyurtma bering va
          profilingizda buyurtmalaringiz holatini kuzating.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/products"
            className="rounded-xl bg-[#FEF3C7] px-6 py-3 text-sm font-semibold text-[#2A254B] hover:bg-amber-200"
          >
            Katalogni ochish
          </Link>
          <Link
            to="/auth"
            className="rounded-xl border border-white/25 px-6 py-3 text-sm font-medium text-white hover:bg-white/10"
          >
            Tizimga kirish
          </Link>
        </div>
      </div>
    </section>
  )
}
