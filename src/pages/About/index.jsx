import { Link } from 'react-router-dom'

export default function About() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <span className="inline-block rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-semibold text-[#2A254B]">
          Biz haqimizda
        </span>
        <h1 className="mt-3 text-3xl font-bold text-[#2A254B]">Avion do‘koni</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Avion — zamonaviy elektronika, noutbuklar, smartfonlar, aqlli soatlar va aksessuarlarni
          qulay narxlarda taqdim etuvchi onlayn do‘kon. Mijozlar uchun qulay shaxsiy kabinet,
          sevimlilar ro‘yxati va tezkor buyurtma berish tizimi mavjud.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <h2 className="font-bold text-[#2A254B]">Tezkor yetkazish</h2>
            <p className="mt-1 text-xs text-slate-600">
              Buyurtma holatini shaxsiy profilingizda real vaqtda kuzatib boring.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold text-[#2A254B]">Sifat kafolati</h2>
            <p className="mt-1 text-xs text-slate-600">
              Barcha mahsulotlar rasmiy kafolat va tekshiruvdan o‘tgan.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <h2 className="font-bold text-[#2A254B]">Doimiy aloqa</h2>
            <p className="mt-1 text-xs text-slate-600">
              Savollaringizni Aloqa sahifasi orqali yuboring, tez javob beramiz.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/products"
            className="rounded-xl bg-[#2A254B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3b3469]"
          >
            Mahsulotlarni ko‘rish
          </Link>
          <Link
            to="/contact"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Biz bilan bog‘lanish
          </Link>
        </div>
      </div>
    </section>
  )
}
