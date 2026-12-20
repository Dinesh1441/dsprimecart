// src/components/store/cart-button.tsx
"use client"

import { useEffect, useState } from "react"
import { ShoppingCart } from "lucide-react"
import { useCartStore } from "@/lib/cart-store"

export function CartButton() {
  const [mounted, setMounted] = useState(false)
  const openCart = useCartStore((s) => s.openCart)
  const count = useCartStore((s) => s.getCount())

  useEffect(() => setMounted(true), [])

  return (
    <button
      onClick={openCart}
      aria-label={mounted ? `Open cart (${count} items)` : "Open cart"}
      className="relative inline-flex items-center justify-center rounded-full p-2 hover:bg-slate-100 transition-colors"
    >
      <ShoppingCart className="h-4 w-4 md:h-5 md:w-5" />
      {mounted && count > 0 && (
        <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  )
}