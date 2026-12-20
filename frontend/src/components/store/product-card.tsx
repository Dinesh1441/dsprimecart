import Image from "next/image"
import Link from "next/link"
import { Heart, ShoppingCart } from "lucide-react"
import type { Product } from "@/types"
import { Badge } from "@/components/ui/badge"
import { useCartStore } from "@/lib/cart-store"
import { AddToCartButton } from "@/components/store/add-to-cart"
import { AddToWishlistButton } from "@/components/store/add-to-wishlist-button"

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
 

  const BackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL
  const inStock = product.stock > 0

  return (
    <div className="group relative flex flex-col rounded md:rounded-xl border bg-white overflow-hidden transition-shadow hover:shadow-md">
      {/* Image */}
      <Link
        href={`/product/${product.slug}`}
        aria-label={product.name}
        className="relative block aspect-square bg-slate-50 overflow-hidden"
      >
        <Image
          src={`${BackendUrl}${product.image}`}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {!inStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70">
            <span className="text-sm font-semibold text-slate-700">Out of Stock</span>
          </div>
        )}
      </Link>

      {/* Wishlist button (hover reveal on desktop, always visible on mobile) */}
      <div
        className="absolute right-2 flex items-center justify-center top-2 h-8 w-8 rounded-full bg-white/90 shadow-sm opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
      >
        <AddToWishlistButton product={product}/>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-2 md:p-4 p-2">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/product/${product.slug}`}
            className="text-xs md:text-sm capitalize font-medium leading-tight hover:underline line-clamp-2"
          >
            {product.name}
          </Link>
          <Badge variant={inStock ? "secondary" : "destructive"} className="md:black hidden shrink-0">
            {inStock ? "In Stock" : "Sold Out"}
          </Badge>
        </div>

        <div dangerouslySetInnerHTML={{ __html: product.shortdes }} className="h-[35] max-h[35] overflow-hidden text-xs capitalize text-muted-foreground" />
        <p className="text-xs text-muted-foreground line-clamp-2">
          
        </p>

        <div className="mt-auto md:flex items-center justify-between pt-2">
          <div className="gap-1 flex items-center">          
            <span className="md:text-md text:sm font-semibold">
            ₹{product.price.toFixed(2)}
          </span>
          <span className="md:text-sm text-xs text-muted-foreground font-semibold">
            <del>₹{product.price.toFixed(2)}</del>
          </span>
          </div>
          <AddToCartButton product={product}/>
          
          
        </div>
      </div>
    </div>
  )
}