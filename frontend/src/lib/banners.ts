export interface Banner {
  id: string
  title: string
  subtitle: string
  cta: string
  href: string
  /** Optional image path in /public/images/ */
  image?: string
}

export const banners: Banner[] = [
  {
    id: "1",
    title: "New Season Arrivals",
    subtitle: "Premium electronics and accessories designed for people who care about how things are made.",
    cta: "Shop Electronics",
    href: "/products",
    image: "/banner/1.png",
  },
  {
    id: "2",
    title: "Carry Less. Do More.",
    subtitle: "Minimalist full-grain leather backpacks built to last a lifetime.",
    cta: "Shop Accessories",
    href: "/products",
    image: "/banner/2.png"
  },
  {
    id: "3",
    title: "Home, Elevated",
    subtitle: "Lighting, decor, and furniture that make every room feel intentional.",
    cta: "Shop Home & Living",
    href: "/products",
    image: "/banner/3.png"
  },
  {
    id: "4",
    title: "Home, Elevated",
    subtitle: "Lighting, decor, and furniture that make every room feel intentional.",
    cta: "Shop Home & Living",
    href: "/products",
    image: "/banner/4.png"
  },
]