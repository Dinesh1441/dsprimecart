// src/components/store/wishlist-button.tsx
"use client"

import { useEffect, useState } from "react"
import { Heart } from "lucide-react"
import { useWishlistStore } from "@/lib/wishlist-store"

export function WishlistButton() {
  const [mounted, setMounted] = useState(false)
  const openWishlist = useWishlistStore((s) => s.openWishlist)
  const count = useWishlistStore((s) => s.getCount())

  useEffect(() => setMounted(true), [])

  return (
    <button
      onClick={openWishlist}
      aria-label={
        mounted
          ? `Open wishlist (${count} items)`
          : "Open wishlist"
      }
      className="relative inline-flex items-center justify-center rounded-full p-2 hover:bg-slate-100 transition-colors"
    >
      <Heart className="h-4 w-4 md:h-5 md:w-5" />
      {mounted && count > 0 && (
        <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  )
}