"use client"

import React from "react"
import { Heart } from "lucide-react"
import { useWishlistStore } from "@/lib/wishlist-store"

export const AddToWishlistButton = ({ product }) => {
  const wishlisted = useWishlistStore((s) => s.has(product._id))
  const toggleItem = useWishlistStore((s) => s.toggleItem)

  function handleClick() {
    toggleItem(product)
  }

  return (
    <div>
      <button
        onClick={handleClick}
        className={`flex items-center gap-1 rounded-full w-8 h-8  flex justify-center items-center   text-sm font-medium transition-colors ${
          wishlisted
            ? "bg-red-600 text-white hover:bg-red-700 active:bg-red-800"
            : "bg-white  hover:bg-primary/5 active:bg-primary/90"
        }`}
        aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        aria-pressed={wishlisted}
      >
        <Heart
          className={`h-4 w-4  ${
            wishlisted ? "fill-white text-white" : ""
          }`}
        />
       
      </button>
    </div>
  )
}