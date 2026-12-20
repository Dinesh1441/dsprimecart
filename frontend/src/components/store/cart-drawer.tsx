"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Minus, Plus, Trash2, X, ShoppingBag } from "lucide-react"
import { useCartStore } from "@/lib/cart-store"
import { QuickCheckoutModal } from "@/components/checkout/QuickCheckoutModal"

export function CartDrawer() {
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const isOpen = useCartStore((s) => s.isOpen)
  const closeCart = useCartStore((s) => s.closeCart)
  const items = useCartStore((s) => s.items)
  const increment = useCartStore((s) => s.increment)
  const decrement = useCartStore((s) => s.decrement)
  const removeItem = useCartStore((s) => s.removeItem)
  const subtotal = useCartStore((s) => s.getSubtotal())
  const count = useCartStore((s) => s.getCount())

  const BackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || ""

  // Lock body scroll + close on Escape
  useEffect(() => {
    if (!isOpen) return
    const original = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const onKey = (e) => {
      if (e.key === "Escape") closeCart()
    }
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = original
      window.removeEventListener("keydown", onKey)
    }
  }, [isOpen, closeCart])

  return (
    <>
      {/* Overlay */}
      <div
        onClick={closeCart}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-200 ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className={`fixed top-0 right-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            <h2 className="text-base font-semibold">
              Your Cart{" "}
              <span className="text-muted-foreground font-normal">
                ({count})
              </span>
            </h2>
          </div>
          <button
            onClick={closeCart}
            aria-label="Close cart"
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
                <ShoppingBag className="h-8 w-8 text-slate-400" />
              </div>
              <p className="text-sm font-medium">Your cart is empty</p>
              <p className="text-xs text-muted-foreground">
                Add products to get started.
              </p>
              <button
                onClick={closeCart}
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

                return (
                  <li key={item._id} className="flex gap-3 py-4">
                    {/* Image */}
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={closeCart}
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
                        onClick={closeCart}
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

                      {/* Qty controls */}
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center rounded-md border">
                          <button
                            onClick={() => decrement(item._id)}
                            aria-label="Decrease quantity"
                            className="flex h-7 w-7 items-center justify-center hover:bg-slate-100 disabled:opacity-40"
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-8 text-center text-sm tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => increment(item._id)}
                            aria-label="Increase quantity"
                            className="flex h-7 w-7 items-center justify-center hover:bg-slate-100 disabled:opacity-40"
                            disabled={
                              item.stock != null &&
                              item.quantity >= item.stock
                            }
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <button
                          onClick={() => removeItem(item._id)}
                          aria-label="Remove item"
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
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="text-lg font-bold">
                ₹{subtotal.toFixed(2)}
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Shipping and taxes calculated at checkout.
            </p>

            <button
              
               onClick={() => {
              closeCart()
              setCheckoutOpen(true)
            }}
              className="mt-3 flex w-full items-center justify-center rounded-md bg-[var(--bg-secondary)] py-3 text-sm font-semibold text-white hover:opacity-90"
            >
              Checkout
            </button>

            <button
              onClick={closeCart}
              className="mt-2 w-full rounded-md border py-2 text-sm hover:bg-slate-50"
            >
              Continue shopping
            </button>
          </div>
        )}
      </aside>
        <QuickCheckoutModal
              isOpen={checkoutOpen}
              onClose={() => setCheckoutOpen(false)}
            />
    </>
  )
}