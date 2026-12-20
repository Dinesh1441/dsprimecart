"use client"

import { useState } from "react"
import { Minus, Plus, ShoppingCart, Heart } from "lucide-react"
import Image from "next/image"
import { useCartStore } from "@/lib/cart-store"
import { useWishlistStore } from "@/lib/wishlist-store"

export function ProductActions({ product }) {
  const [qty, setQty] = useState(1)
  const inStock = product.stock > 0
  const max = Math.max(1, product.stock)

  const addItem = useCartStore((s) => s.addItem)
  const openCart = useCartStore((s) => s.openCart)

  const wishlisted = useWishlistStore((s) => s.has(product._id))
  const toggleWishlist = useWishlistStore((s) => s.toggleItem)

  function dec() {
    setQty((q) => Math.max(1, q - 1))
  }
  function inc() {
    setQty((q) => Math.min(max, q + 1))
  }

  function addToCart() {
    if (!inStock) return
    addItem(product, qty)
    openCart()
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-stretch gap-2">
        <div className="flex  items-center rounded-lg border-2 border-red-400">
          <button
            onClick={dec}
            disabled={!inStock || qty <= 1}
            aria-label="Decrease quantity"
            className="rounded-r-none h-10 w-10 flex items-center justify-center disabled:opacity-40"
          >
            <Minus className="h-5 w-4" />
          </button>
          <span
            className="w-10 text-center text-sm font-medium tabular-nums"
            aria-live="polite"
          >
            {qty}
          </span>
          <button
            onClick={inc}
            disabled={!inStock || qty >= max}
            aria-label="Increase quantity"
            className="rounded-l-none h-10 w-10 flex items-center justify-center disabled:opacity-40"
          >
            <Plus className="h-5 w-4" />
          </button>
        </div>

        <button
          className="flex-1 text-nowrap bg-[var(--bg-secondary)] flex text-white px-5 py-2 items-center justify-center rounded-md disabled:opacity-50"
          disabled={!inStock}
          onClick={addToCart}
        >
          <ShoppingCart className="h-4 w-4 mr-2" />
          {inStock ? "Add to Cart" : "Out of Stock"}
        </button>

        <button
          onClick={() => toggleWishlist(product)}
          aria-pressed={wishlisted}
          className={`flex-1 px-5 py-2 border-2 border-red-400 flex rounded-md items-center justify-center transition-colors ${
            wishlisted
              ? "bg-red-50 text-red-600"
              : "hover:bg-red-50"
          }`}
        >
          <Heart
            className={`h-4 w-4 mr-2 ${
              wishlisted ? "fill-red-600 text-red-600" : ""
            }`}
          />
          {wishlisted ? "Wishlisted" : "Add to Wishlist"}
        </button>
      </div>

      <button
        className="w-full animate-bounce text-md py-2 rounded-md bg-[var(--bg-secondary)] text-white relative overflow-hidden group disabled:opacity-50"
        disabled={!inStock}
        onClick={addToCart}
      >
        <div className="relative z-10 flex items-center justify-center gap-2">
          <div className="flex -space-x-2">
            <Image
              src="/payment/phonepay.png"
              width={20}
              height={20}
              className="h-5 w-5 bg-white p-[2px] rounded-full"
              alt="PhonePe"
            />
            <Image
              src="/payment/google-pay.webp"
              width={20}
              height={20}
              className="h-5 w-5 bg-white p-[2px] rounded-full"
              alt="Google Pay"
            />
            <Image
              src="/payment/paytm.webp"
              width={20}
              height={20}
              className="h-5 w-5 bg-white p-[2px] rounded-full"
              alt="Paytm"
            />
          </div>
          <span>Buy Now</span>
        </div>
      </button>
    </div>
  )
}