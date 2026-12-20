"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

export const useWishlistStore = create(
  persist(
    (set, get) => ({
      items: [], // { _id, name, slug, image, price, mrp, stock }
      isOpen: false,

      // ── Drawer ───────────────────────────────────────────
      openWishlist: () => set({ isOpen: true }),
      closeWishlist: () => set({ isOpen: false }),
      toggleWishlist: () => set((s) => ({ isOpen: !s.isOpen })),

      // ── Items ────────────────────────────────────────────
      addItem: (product) => {
        const items = get().items
        if (items.some((i) => i._id === product._id)) {
          // Already wishlisted — just open the drawer
          set({ isOpen: true })
          return
        }
        set({
          items: [
            ...items,
            {
              _id: product._id,
              name: product.name,
              slug: product.slug,
              image: product.image,
              price: product.price,
              mrp: product.mrp,
              stock: product.stock ?? 0,
            },
          ],
          isOpen: true,
        })
      },

      removeItem: (_id) => {
        set({ items: get().items.filter((i) => i._id !== _id) })
      },

      toggleItem: (product) => {
        const exists = get().items.some((i) => i._id === product._id)
        if (exists) get().removeItem(product._id)
        else get().addItem(product)
      },

      clearWishlist: () => set({ items: [] }),

      // ── Derived ──────────────────────────────────────────
      has: (_id) => get().items.some((i) => i._id === _id),
      getCount: () => get().items.length,
    }),
    {
      name: "ds-wishlist",
      partialize: (state) => ({ items: state.items }),
      skipHydration: true, 
    }
  )
)