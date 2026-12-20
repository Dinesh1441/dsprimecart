const apiUrl =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"



// ── GET all products (paginated) ─────────────────────────────
export const getProducts = async (limit = 10, page = 1) => {

  
  const response = await fetch(
    `${apiUrl}/products?limit=${limit}&page=${page}`,
    { method: "GET", cache: "no-store", }
  )

  
  if (!response.ok) {
    throw new Error("Failed to fetch products")
  }
  

  const json = await response.json()
  return json.data ?? []
}

// ── GET one product by slug ─────────────────────────────────
// Backend returns { success, data: [ ... ] } because it uses find().
// We grab the first match and return a single object (or null).
export const getProductBySlug = async (slug) => {
  try {

    
    // console.log("getProductBySlug", slug);
    const response = await fetch(
      `${apiUrl}/products/slug/${slug}`,
      { method: "GET", cache: "no-store" }
    )


    if (!response.ok) {
      throw new Error("Failed to fetch product")
    }

    const json = await response.json()
    console.log("getProductBySlug", json);
    const item = json.product
    return item ?? null
  } catch (error) {
    console.error("Error fetching product:", error)
    return null
  }
}

// Returns { _id, productId, videoUrl } or null
export const getProductVideo = async (productId) => {
  if (!productId) return null
  try {
    const res = await fetch(`${apiUrl}/product-videos/${productId}`, {
      cache: "no-store",
    })
    if (!res.ok) return null
    const json = await res.json()
    return json?.video ?? null
  } catch (err) {
    console.error("getProductVideo error:", err)
    return null
  }
}

// ── GET products filtered by category/subcategory/search ────
export const getProductsFiltered = async ({
  categoryId,
  subcategoryId,
  searchTerm,
  sortBy,
  sortDir = "desc",
  limit = 100,
  page = 1,
}) => {
  const params = new URLSearchParams()
  params.set("limit", String(limit))
  params.set("page", String(page))
  if (categoryId) params.set("categoryId", categoryId)
  if (subcategoryId) params.set("subcategoryId", subcategoryId)
  if (searchTerm) params.set("searchTerm", searchTerm)
  if (sortBy) params.set("sortBy", sortBy)
  params.set("sortDir", sortDir)

  console.log("params", params.toString())

  const res = await fetch(`${apiUrl}/products?${params.toString()}`, {
    method: "GET",
  })
  if (!res.ok) throw new Error("Failed to fetch products")
  const json = await res.json()
  return {
    items: json.data ?? [],
    total: json.pagination?.total ?? 0,
  }
}


// ── GET search suggestions (paginated) ─────────────────────
export const searchProducts = async (term, { page = 1, limit = 6 } = {}) => {
  if (!term?.trim()) {
    return { items: [], hasNext: false, page: 1 }
  }

  const params = new URLSearchParams()
  params.set("searchTerm", term.trim())
  params.set("limit", String(limit))
  params.set("page", String(page))

  try {
    const res = await fetch(`${apiUrl}/products?${params.toString()}`, {
      method: "GET",
      cache: "no-store",
    })
    if (!res.ok) {
      return { items: [], hasNext: false, page }
    }
    const json = await res.json()
    return {
      items: json.data ?? [],
      hasNext: json.pagination?.hasNext ?? false,
      page: json.pagination?.page ?? page,
    }
  } catch (err) {
    console.error("[searchProducts] error:", err)
    return { items: [], hasNext: false, page }
  }
}