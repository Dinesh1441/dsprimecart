"use client"

import Image from "next/image"
import Link from "next/link"
import { ShoppingCart } from "lucide-react"
import { useCartStore } from "@/lib/cart-store"

export function LinkedProducts({ items = [], backendUrl = "" }) {
  const addItem = useCartStore((s) => s.addItem)
  const openCart = useCartStore((s) => s.openCart)

  if (!items.length) return null

  function handleAdd(item, e) {
    e.preventDefault()
    e.stopPropagation()
    // Build a minimal product object the cart store can handle.
    // If you have the full product, fetch it first — here we use the
    // fields available on linkProductIds.
    addItem(
      {
        _id: item._id,
        name: item.name,
        slug: item.slug,
        image: item.image,
        price: item.price ?? 0, // include price if your API returns it
        stock: item.stock ?? 100,
        hasVariant: false,
      },
      1
    )
    openCart()
  }

  return (
    <section className="mt-0">
      <p className="text-md md:text-md font-bold tracking-tight mb-6">
        Also Available
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 md:gap-3">
        {items.map((item) => {
          const imgSrc = item.image?.startsWith("http")
            ? item.image
            : `${backendUrl}${item.image}`

          return (
            <div
              key={item._id}
              className="group bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-100 flex flex-col   "
            >
              {/* Image + name redirect to product page */}
              <Link
                href={`/product/${item.slug}`}
                className="block w-full "
                aria-label={item.name}
              >
                <div className="relative aspect-square bg-gray-50">
                  <Image
                    src={imgSrc}
                    alt={item.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="  object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              
              </Link>

              {/* Add to cart for the linked item */}
              <div className="p-3 pt-0 mt-auto">
                
                <button
                  onClick={(e) => handleAdd(item, e)}
                  className="w-full flex items-center justify-center gap-1 bg-[var(--bg-secondary)] text-white text-[9px] py-2 px-1 rounded-sm hover:opacity-90 transition-opacity"
                >
                  <ShoppingCart className="h-3 w-3" />
                  Add 
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}