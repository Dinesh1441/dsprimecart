"use client"

import React from 'react'
import { useCartStore } from "@/lib/cart-store"
import { ShoppingCart } from 'lucide-react'



export const   AddToCartButton = ({product}) => {


 const addItem = useCartStore((s) => s.addItem)
  const openCart = useCartStore((s) => s.openCart) 
  const inStock = product.stock > 0
   function addToCart() {
    if (!inStock) return
    addItem(product, 1)
    openCart()
  }
  return (
    <div>
      <button onClick={addToCart} className="flex items-center gap-1 rounded-md bg-primary px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-primary/80 active:bg-primary/90 w-full justify-center"  disabled={!inStock} aria-label="Add to cart">
            <ShoppingCart className="h-4 w-4 mr-1" />
            Add
          </button>
    </div>
  )
}


