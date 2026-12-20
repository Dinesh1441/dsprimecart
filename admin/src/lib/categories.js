export const categories = [
  {
    id: "cat_electronics",
    name: "Electronics",
    slug: "electronics",
    subcategories: [
      { id: "sub_headphones", name: "Headphones", slug: "headphones" },
      { id: "sub_keyboards", name: "Keyboards", slug: "keyboards" },
      { id: "sub_monitors", name: "Monitors", slug: "monitors" },
      { id: "sub_cameras", name: "Cameras", slug: "cameras" },
    ],
  },
  {
    id: "cat_electronics2",
    name: "Electronics",
    slug: "electronics",
    subcategories: [
      { id: "sub_headphones", name: "Headphones", slug: "headphones" },
      { id: "sub_keyboards", name: "Keyboards", slug: "keyboards" },
      { id: "sub_monitors", name: "Monitors", slug: "monitors" },
      { id: "sub_cameras", name: "Cameras", slug: "cameras" },
    ],
  },
  {
    id: "cat_electronics3",
    name: "Electronics",
    slug: "electronics",
    subcategories: [
      { id: "sub_headphones", name: "Headphones", slug: "headphones" },
      { id: "sub_keyboards", name: "Keyboards", slug: "keyboards" },
      { id: "sub_monitors", name: "Monitors", slug: "monitors" },
      { id: "sub_cameras", name: "Cameras", slug: "cameras" },
    ],
  },
  {
    id: "cat_electronics4",
    name: "Electronics",
    slug: "electronics",
    subcategories: [
      { id: "sub_headphones", name: "Headphones", slug: "headphones" },
      { id: "sub_keyboards", name: "Keyboards", slug: "keyboards" },
      { id: "sub_monitors", name: "Monitors", slug: "monitors" },
      { id: "sub_cameras", name: "Cameras", slug: "cameras" },
    ],
  },
  {
    id: "cat_electronics5",
    name: "Electronics",
    slug: "electronics",
    subcategories: [
      { id: "sub_headphones", name: "Headphones", slug: "headphones" },
      { id: "sub_keyboards", name: "Keyboards", slug: "keyboards" },
      { id: "sub_monitors", name: "Monitors", slug: "monitors" },
      { id: "sub_cameras", name: "Cameras", slug: "cameras" },
    ],
  },
  {
    id: "cat_electronics6",
    name: "Electronics",
    slug: "electronics",
    subcategories: [
      { id: "sub_headphones", name: "Headphones", slug: "headphones" },
      { id: "sub_keyboards", name: "Keyboards", slug: "keyboards" },
      { id: "sub_monitors", name: "Monitors", slug: "monitors" },
      { id: "sub_cameras", name: "Cameras", slug: "cameras" },
    ],
  },
  {
    id: "cat_electronics7",
    name: "Electronics",
    slug: "electronics",
    subcategories: [
      { id: "sub_headphones", name: "Headphones", slug: "headphones" },
      { id: "sub_keyboards", name: "Keyboards", slug: "keyboards" },
      { id: "sub_monitors", name: "Monitors", slug: "monitors" },
      { id: "sub_cameras", name: "Cameras", slug: "cameras" },
    ],
  },
  {
    id: "cat_accessories",
    name: "Accessories",
    slug: "accessories",
    subcategories: [
      { id: "sub_backpacks", name: "Backpacks", slug: "backpacks" },
      { id: "sub_wallets", name: "Wallets", slug: "wallets" },
      { id: "sub_belts", name: "Belts", slug: "belts" },
    ],
  },
  {
    id: "cat_clothing",
    name: "Clothing",
    slug: "clothing",
    subcategories: [
      { id: "sub_shirts", name: "Shirts", slug: "shirts" },
      { id: "sub_jackets", name: "Jackets", slug: "jackets" },
      { id: "sub_pants", name: "Pants", slug: "pants" },
    ],
  },
]

export function getCategoryById(id) {
  return categories.find((c) => c.id === id)
}

export function getSubcategoryById(id) {
  for (const category of categories) {
    const sub = category.subcategories.find((s) => s.id === id)
    if (sub) return { category, subcategory: sub }
  }
  return undefined
}