"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [], // { _id, name, slug, image, price, mrp, quantity, stock }
      isOpen: false,
      cartId: null, // for guest cart on backend (UUID)
      isSyncing: false,

      // ── Drawer ───────────────────────────────────────────
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),

      // ── Items ────────────────────────────────────────────
      addItem: (product, qty = 1) => {
        const items = get().items
        const existing = items.find((i) => i._id === product._id)

        if (existing) {
          const nextQty = Math.min(
            existing.quantity + qty,
            product.stock ?? Infinity
          )
          set({
            items: items.map((i) =>
              i._id === product._id ? { ...i, quantity: nextQty } : i
            ),
            isOpen: true,
          })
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
              quantity: Math.min(qty, product.stock ?? Infinity),
            },
          ],
          isOpen: true,
        })
      },

      updateQty: (_id, qty) => {
        if (qty <= 0) {
          get().removeItem(_id)
          return
        }
        set({
          items: get().items.map((i) =>
            i._id === _id
              ? {
                  ...i,
                  quantity: Math.min(qty, i.stock ?? Infinity),
                }
              : i
          ),
        })
      },

      increment: (_id) => {
        const item = get().items.find((i) => i._id === _id)
        if (!item) return
        get().updateQty(_id, item.quantity + 1)
      },

      decrement: (_id) => {
        const item = get().items.find((i) => i._id === _id)
        if (!item) return
        get().updateQty(_id, item.quantity - 1)
      },

      removeItem: (_id) => {
        set({ items: get().items.filter((i) => i._id !== _id) })
      },

      clearCart: () => set({ items: [] }),

      // ── Derived ──────────────────────────────────────────
      getSubtotal: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      getCount: () =>
        get().items.reduce((sum, i) => sum + i.quantity, 0),

      // ── Backend sync (added in a later step) ─────────────
      setCartId: (cartId) => set({ cartId }),
      replaceItems: (items) => set({ items }),
    }),
    {
      name: "ds-cart", // localStorage key
      partialize: (state) => ({
        items: state.items,
        cartId: state.cartId,
      }),
      skipHydration: true, 
    }
  )
)