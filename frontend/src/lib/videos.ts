export interface ProductVideo {
  id: string
  title: string
  /** Product ID to link "Add to Cart" to */
  productId: string
  price: number
  /** Video file in /public/videos/ or a remote URL */
  src: string
  /** Optional poster image shown before playback */
  poster?: string
}

export const videos: ProductVideo[] = [
  {
    id: "v1",
    title: "Wireless Noise-Cancelling Headphones",
    productId: "1",
    price: 199.99,
    src: "/video.mp4",
    poster: "/images/products/headphones.jpg",
  },
  {
    id: "v2",
    title: "Mechanical Keyboard (75%)",
    productId: "2",
    price: 129.99,
    src: "/video.mp4",
    poster: "/images/products/keyboard.jpg",
  },
  {
    id: "v3",
    title: "Leather Backpack",
    productId: "5",
    price: 89.99,
    src: "/video.mp4",
    poster: "/images/products/backpack.jpg",
  },
  {
    id: "v4",
    title: "Leather Backpack",
    productId: "5",
    price: 89.99,
    src: "/video.mp4",
    poster: "/images/products/backpack.jpg",
  },
  {
    id: "v5",
    title: "Leather Backpack",
    productId: "5",
    price: 89.99,
    src: "/video.mp4",
    poster: "/images/products/backpack.jpg",
  },
]