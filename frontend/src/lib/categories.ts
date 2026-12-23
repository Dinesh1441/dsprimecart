

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

export async function getCategories() {

  //  'use cache';
  //  cacheLife('hours');
   
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/categories`,
      {
        cache: "no-store",
      }
    );

    if (!res.ok) {
      throw new Error("Failed to fetch categories");
    }

    const data = await res.json();

    // console.log(data)
    return data.data;
  } catch (error) {
    console.error("Categories error:", error);
    return [];
  }
}


export async function getSubCategories() {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/subcategories`,
      {
        cache: "no-store",
      }
    );

    if (!res.ok) {
      throw new Error("Failed to fetch categories");
    }

    const data = await res.json();

    return data.data;
  } catch (error) {
    console.error("Categories error:", error);
    return [];
  }
}


// ── GET all subcategories (optionally filtered by category _id) ─
export async function getSubCategoriesByCatgory(categoryId) {
  try {
    const url = categoryId
      ? `${apiUrl}/subcategories?categoryId=${encodeURIComponent(categoryId)}&limit=100`
      : `${apiUrl}/subcategories?limit=100`

    const res = await fetch(url, { next: { revalidate: 60 } })
    if (!res.ok) throw new Error("Failed to fetch subcategories")
    const json = await res.json()
    return json.data ?? []
  } catch (error) {
    console.error("Subcategories error:", error)
    return []
  }
}

// ── GET one category by slug OR _id (backend accepts both) ──
export async function getCategoryBySlug(slug) {
  if (!slug) return null
  try {
    const res = await fetch(
      `${apiUrl}/categories/${encodeURIComponent(slug)}`,
      { next: { revalidate: 60 } }
    )
    if (!res.ok) return null
    const json = await res.json()
    return json.data ?? null
  } catch (error) {
    console.error("getCategoryBySlug error:", error)
    return null
  }
}

// ── GET one subcategory by slug OR _id ──────────────────────
export async function getSubcategoryBySlug(slug) {
  if (!slug) return null
  try {
    const res = await fetch(
      `${apiUrl}/subcategories/${encodeURIComponent(slug)}`,
      { next: { revalidate: 60 } }
    )
    if (!res.ok) return null
    const json = await res.json()
    return json.data ?? null
  } catch (error) {
    console.error("getSubcategoryBySlug error:", error)
    return null
  }
}

// ── GET one category by _id (for product joins) ─────────────
export async function getCategoryById(id) {
  if (!id) return null
  try {
    const res = await fetch(
      `${apiUrl}/categories/${encodeURIComponent(id)}`,
      { next: { revalidate: 60 } }
    )
    if (!res.ok) return null
    const json = await res.json()
    return json.data ?? null
  } catch (error) {
    console.error("getCategoryById error:", error)
    return null
  }
}


// lib/categories.ts

export async function getProductsByCategory({
  categoryId,
  limit = 10,
  page = 1,
  sortBy = "createdAt",
  sortDir = "desc",
}) {
  if (!categoryId) return { items: [], total: 0 };

  const params = new URLSearchParams();
  params.set("limit", String(limit));
  params.set("page", String(page));
  params.set("categoryId", categoryId);
  params.set("sortBy", sortBy);
  params.set("sortDir", sortDir);

  try {
    const res = await fetch(`${apiUrl}/products?${params.toString()}`, {
      method: "GET",
      cache: "no-store",
    });
    if (!res.ok) throw new Error("Failed to fetch products");
    const json = await res.json();
    return {
      items: json.data ?? [],
      total: json.pagination?.total ?? 0,
    };
  } catch (error) {
    console.error("getProductsByCategory error:", error);
    return { items: [], total: 0 };
  }
}