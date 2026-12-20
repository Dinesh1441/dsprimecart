import { Badge } from "@/components/ui/badge"
import { StarRating } from "@/components/store/star-rating"
import ProductDescription from "./product-description"

export function ProductInfo({
  product,
  rating = 0,
  reviewCount = 0,
}) {
  const inStock = product.stock > 0
  const categoryName = product.categoryIds?.[0]?.name

  const discountPercent =
    product.mrp && product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        {categoryName && (
          <Badge variant="secondary" className="shadow">
            {categoryName}
          </Badge>
        )}
        <Badge
          className={
            inStock ? "bg-white text-green-800" : "bg-destructive text-white"
          }
        >
          {inStock ? "In Stock" : "Out of Stock"}
        </Badge>
      </div>

      <h1 className="text-xl md:text-2xl font-medium tracking-tight leading-tight">
        {product.name}
      </h1>

      {reviewCount > 0 && (
        <div className="flex items-center gap-2">
          <StarRating rating={rating} size={16} />
          <span className="text-sm text-muted-foreground">
            {rating.toFixed(1)} ({reviewCount} reviews)
          </span>
        </div>
      )}

      <div className="flex  gap-2 items-end">
        <span className="text-2xl h-[30] font-bold text-red-600">₹{product.price.toFixed(2)}</span>
        {inStock && product.stock < 10 && (
          <span className="text-sm text-amber-600">
            Only {product.stock} left
          </span>
        )}
        {product.mrp && product.mrp > product.price && (
          <span className="text-xl font-semibold text-muted-foreground">
            <del>₹{product.mrp.toFixed(2)}</del>
          </span>
        )}
        
        {discountPercent > 0 && (
          <span className="px-3 text-lg font-bold text-white bg-black rounded">
            {discountPercent}%
          </span>
        )}
      </div>

      <ProductDescription
        description={product.shortdes || product.longdes || ""}
      />
    </div>
  )
}