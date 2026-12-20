// src/components/store/cart-count.tsx
"use client"
import { useCartStore } from "@/lib/cart-store"

export function CartCount() {
  const count = useCartStore((s) => s.getCount())
  return <span className="text-sm">Cart ({count})</span>
}