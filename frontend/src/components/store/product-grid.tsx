import { ProductCard } from "./product-card"

export function ProductGrid({ products = [], emptyMessage = "No products found." }) {
  if (!products.length) {
    return (
      <div className="rounded-xl border border-dashed p-12 text-center text-muted-foreground">
        {emptyMessage}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      {products.map((p) => (
        <ProductCard key={p._id} product={p} />
      ))}
    </div>
  )
}