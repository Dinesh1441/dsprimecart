export interface Marketplace {
  id: string
  name: string
  /** Short tagline shown under the name */
  tagline: string
  /** Rating out of 5 */
  rating: number
  /** Number of reviews/orders, e.g. "12K+" */
  reviews: string
  /** Background color class for the logo tile */
  color: string
  /** Optional logo image in /public/logos/ */
  logo?: string
  /** Where the card links to */
  href: string
}

export const marketplaces: Marketplace[] = [
  {
    id: "amazon",
    name: "Amazon",
    logo: "amazon.webp",
    tagline: "Official Store",
    rating: 4.8,
    reviews: "12K+",
    color: "bg-[#FF9900]",
    href: "",
  },
  {
    id: "flipkart",
    name: "Flipkart",
    logo: "flipkart.webp",
    tagline: "Top Seller",
    rating: 4.7,
    reviews: "9K+",
    color: "bg-[#2874F0]",
    href: "",
  },
  {
    id: "meesho",
    name: "Meesho",
    logo : "meesho.webp",
    tagline: "Trending",
    rating: 4.6,
    reviews: "15K+",
    color: "bg-[#F43397]",
    href: "",
  },
  // {
  //   id: "myntra",
  //   name: "Myntra",
  //   tagline: "Fashion Partner",
  //   rating: 4.5,
  //   reviews: "7K+",
  //   color: "bg-[#FF3F6C]",
  //   href: "/products?store=myntra",
  // },
]