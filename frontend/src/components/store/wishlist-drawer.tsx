"use client"

import { useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { Heart, Trash2, X, ShoppingCart } from "lucide-react"
import { useWishlistStore } from "@/lib/wishlist-store"
import { useCartStore } from "@/lib/cart-store"

export function WishlistDrawer() {
  const isOpen = useWishlistStore((s) => s.isOpen)
  const closeWishlist = useWishlistStore((s) => s.closeWishlist)
  const items = useWishlistStore((s) => s.items)
  const removeItem = useWishlistStore((s) => s.removeItem)
  const count = useWishlistStore((s) => s.getCount())

  const addToCart = useCartStore((s) => s.addItem)

  const BackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || ""

  // Lock body scroll + close on Escape
  useEffect(() => {
    if (!isOpen) return
    const original = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const onKey = (e) => {
      if (e.key === "Escape") closeWishlist()
    }
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = original
      window.removeEventListener("keydown", onKey)
    }
  }, [isOpen, closeWishlist])

  function moveToCart(item) {
    addToCart(item, 1)
    removeItem(item._id)
    // addToCart opens the cart drawer; close wishlist so they don't stack
    closeWishlist()
  }

  return (
    <>
      {/* Overlay */}
      <div
        onClick={closeWishlist}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-200 ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Wishlist"
        className={`fixed top-0 right-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5" />
            <h2 className="text-base font-semibold">
              Wishlist{" "}
              <span className="text-muted-foreground font-normal">
                ({count})
              </span>
            </h2>
          </div>
          <button
            onClick={closeWishlist}
            aria-label="Close wishlist"
            className="rounded-full p-2 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <div className="rounded-full bg-slate-100 p-4">
                <Heart className="h-8 w-8 text-slate-400" />
              </div>
              <p className="text-sm font-medium">Your wishlist is empty</p>
              <p className="text-xs text-muted-foreground">
                Save items you love for later.
              </p>
              <button
                onClick={closeWishlist}
                className="mt-2 rounded-md bg-[var(--bg-secondary)] px-4 py-2 text-sm text-white hover:opacity-90"
              >
                Continue shopping
              </button>
            </div>
          ) : (
            <ul className="divide-y">
              {items.map((item) => {
                const src = item.image?.startsWith("http")
                  ? item.image
                  : `${BackendUrl}${item.image ?? ""}`
                const inStock = (item.stock ?? 0) > 0

                return (
                  <li key={item._id} className="flex gap-3 py-4">
                    {/* Image */}
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={closeWishlist}
                      className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border bg-slate-50"
                    >
                      <Image
                        src={src || "/product.webp"}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-contain p-1"
                      />
                    </Link>

                    {/* Info */}
                    <div className="flex min-w-0 flex-1 flex-col">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeWishlist}
                        className="line-clamp-2 text-sm font-medium hover:underline"
                      >
                        {item.name}
                      </Link>

                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="font-semibold">
                          ₹{item.price.toFixed(2)}
                        </span>
                        {item.mrp && item.mrp > item.price && (
                          <span className="text-xs text-muted-foreground line-through">
                            ₹{item.mrp.toFixed(2)}
                          </span>
                        )}
                      </div>

                      {!inStock && (
                        <p className="mt-1 text-xs text-red-500">
                          Out of stock
                        </p>
                      )}

                      {/* Actions */}
                      <div className="mt-2 flex items-center gap-3">
                        <button
                          onClick={() => moveToCart(item)}
                          disabled={!inStock}
                          className="inline-flex items-center gap-1 rounded-md bg-[var(--bg-secondary)] px-2.5 py-1 text-xs font-medium text-white hover:opacity-90 disabled:opacity-40"
                        >
                          <ShoppingCart className="h-3 w-3" />
                          Move to cart
                        </button>
                        <button
                          onClick={() => removeItem(item._id)}
                          aria-label="Remove from wishlist"
                          className="text-muted-foreground hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t px-5 py-4">
            <button
              onClick={closeWishlist}
              className="w-full rounded-md border py-2 text-sm hover:bg-slate-50"
            >
              Continue shopping
            </button>
          </div>
        )}
      </aside>
    </>
  )
}