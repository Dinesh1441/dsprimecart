// ── Product ───────────────────────────────────────────────────
export interface Product {
  id: string
  slug: string
  name: string
  description: string
  mrp?: number
  price: number
  image: string
  categoryId: string       // e.g. "cat_electronics"
  subcategoryId?: string   // e.g. "sub_headphones"
  stock: number
  isVariant?: boolean
  createdAt: string
}

// ── Cart ──────────────────────────────────────────────────────
export interface CartItem {
  product: Product
  quantity: number
}

export interface Cart {
  items: CartItem[]
  subtotal: number
  itemCount: number
}

// ── Orders ────────────────────────────────────────────────────
export type OrderStatus = "pending" | "paid" | "shipped" | "delivered" | "cancelled"

export interface Order {
  id: string
  items: CartItem[]
  total: number
  status: OrderStatus
  createdAt: string
}

// ── User / Auth (for the account menu) ────────────────────────
export interface User {
  id: string
  name: string
  email: string
  avatar?: string
}

export interface Subcategory {
  id: string
  name: string
  slug: string
  image?: string
}

export interface Category {
  id: string
  name: string
  slug: string
  image?: string
  des?: string
  gradient: string
  subcategories: Subcategory[]
}



// ── Banners ───────────────────────────────────────────────────
export interface Banner {
  id: string
  title: string
  subtitle: string
  cta: string
  href: string
  gradient: string
  image?: string
}


// ── Reviews ───────────────────────────────────────────────────
export interface Review {
  id: string
  productId: string
  author: string
  /** 1–5 */
  rating: number
  title: string
  body: string
  createdAt: string
  verified?: boolean
}