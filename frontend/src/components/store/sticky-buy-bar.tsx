"use client"

import { useEffect, useState } from "react"
import { ShoppingCart } from "lucide-react"
import type { Product } from "@/types"
import Image from "next/image"
import { AddToCartButton } from "./add-to-cart"

interface StickyBuyBarProps {
  product: Product
  onAdd: () => void
}

export function StickyBuyBar({ product, onAdd }: StickyBuyBarProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // Show when the page has scrolled past the main CTA
    const onScroll = () => setVisible(window.scrollY > 600)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const inStock = product.stock > 0
  const BackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL

   const discountPercent =
    product.mrp && product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0

  return (
    <div
      className={`fixed inset-x-0 max-w-full bottom-0 z-40 border-t bg-white p-3 transition-transform duration-300 ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="flex items-center justify-between gap-3">

        <div className="min-w-0   flex gap-3 items-center">
          <div className="">
            <Image src={`${BackendUrl}${product.image}`} alt={product.name} width={50} height={50} className="rounded" />
          </div>
          <div className="w-full">
          <p className="text-sm font-medium truncate  ">{product.name}</p>
          <p className="text-lg text-red-600 font-semibold "><del className="text-sm me-2 text-muted-foreground ">₹{product.mrp.toFixed(2)}</del> <span className="me-2">₹{product.price.toFixed(2)} </span>
          
           {discountPercent > 0 && (
          <span className="px-3 text-lg font-bold text-white bg-black rounded">
            {discountPercent}%
          </span>
        )}</p>
          </div>
        </div>
        <div className=" ps-4 md:p-0">
        <AddToCartButton product={product} />
        </div>
        {/* <button
          className="ml-auto"
          disabled={!inStock}
          onClick={onAdd}
          className={`flex items-center justify-center rounded-lg h-10  bg-black text-white transition-colors duration-300 px-5`}
        >
          <ShoppingCart className="h-4 w-4 mr-2" />
          {inStock ? "Ad d" : "Sold out"}
        </button> */}
      </div>
    </div>
  )
}