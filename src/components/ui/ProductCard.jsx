export default function ProductCard({ product }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="aspect-square rounded-lg bg-slate-100" />
      <h3 className="mt-3 font-semibold text-slate-900">
        {product?.title ?? 'Mahsulot nomi'}
      </h3>
      <p className="text-sm text-slate-500">
        {product?.price != null ? `$${product.price}` : 'Narxi'}
      </p>
    </div>
  )
}
