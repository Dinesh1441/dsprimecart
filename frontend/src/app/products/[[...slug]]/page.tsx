import { Suspense } from "react"
import { notFound } from "next/navigation"
import { getCategories, getCategoryBySlug, getSubcategoryBySlug } from "@/lib/categories"
import { getProductsFiltered } from "@/lib/products"
import { ProductGrid } from "@/components/store/product-grid"
import { ProductFilters } from "@/components/store/product-filters"
import { ProductBreadcrumbs } from "@/components/store/product-breadcrumbs"




// ── SEO metadata ─────────────────────────────────────────────
export async function generateMetadata({ params }) {
  const { slug = [] } = await params
  const [categorySlug, subcategorySlug] = slug

  const category = categorySlug ? await getCategoryBySlug(categorySlug) : null
  const subcategory = subcategorySlug
    ? await getSubcategoryBySlug(subcategorySlug)
    : null

  const title = subcategory?.name
    ? `${subcategory.name} — ${category?.name ?? ""}`
    : category?.name
    ? category.name
    : "All Products"

  return {
    title,
    description: category?.description ?? "Browse our full catalog.",
  }
}

// ── Skeleton ─────────────────────────────────────────────────
function ProductsSkeleton() {
  return (
    <div className="container mx-auto px-4 md:px-8 py-6">
      <div className="h-4 w-64 rounded bg-slate-100 mb-6" />
      <div className="h-9 w-48 rounded bg-slate-100 mb-2" />
      <div className="h-4 w-32 rounded bg-slate-100 mb-8" />
      <div className="flex flex-col md:flex-row gap-8">
        <div className="w-full md:w-64 space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 rounded-xl bg-slate-100" />
          ))}
        </div>
        <div className="flex-1 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-square rounded-xl bg-slate-100" />
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Content ──────────────────────────────────────────────────
async function ProductsContent({ params, searchParams }) {
  const { slug = [] } = await params
  const sp = await searchParams

  const categorySlug = slug[0]
  const subcategorySlug = slug[1]

  // console.log(slug, sp)

  const allCetegories = await getCategories();

  // 1. Resolve slugs → backend docs
  const category = categorySlug ? await getCategoryBySlug(categorySlug) : null
  if (categorySlug && !category) notFound()          

  const subcategory = subcategorySlug
    ? await getSubcategoryBySlug(subcategorySlug)
    : null
  if (subcategorySlug && !subcategory) notFound()          

  // 2. Subcategory must belong to the category
  if (
    subcategory &&
    category &&
    !subcategory.categories?.some(
      (c) => String(c._id ?? c) === String(category._id)
    )
  ) {
    notFound()
  }

  // 3. Fetch filtered products
  const { items: filtered, total } = await getProductsFiltered({
    categoryId: category?._id,
    subcategoryId: subcategory?._id,
    searchTerm: sp.search,
    sortBy:
      sp.sort === "price-asc" || sp.sort === "price-desc"
        ? "price"
        : sp.sort === "name"
        ? "name"
        : "createdAt",
    sortDir:
      sp.sort === "price-asc" ||
      sp.sort === "name" ||
      sp.sort === "oldest"
        ? "asc"
        : "desc",
    limit: 100,
    page: 1,
  })

  const heading = subcategory?.name || category?.name || "All Products"

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Products", href: "/products" },
    ...(category
      ? [
          {
            label: category.name,
            href: subcategory ? `/products/${category.slug}` : undefined,
          },
        ]
      : []),
    ...(subcategory ? [{ label: subcategory.name }] : []),
  ]

  return (
    <div className="container mx-auto px-4 md:px-8 py-6">
      <ProductBreadcrumbs items={breadcrumbs} />

      <div className="mt-4 mb-4">
        <h1 className="text-xl md:text-3xl font-bold tracking-tight">{heading}</h1>
        <p className="text-muted-foreground mt-1">
          {total} product{total !== 1 ? "s" : ""}
          {sp.search && (
            <>
              {" "}
              matching{" "}
              <span className="font-medium text-foreground">
                “{sp.search}”
              </span>
            </>
          )}
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        <ProductFilters
          categorySlug={categorySlug}
          subcategorySlug={subcategorySlug}
          currentCategory={category}
          allCategories={allCetegories}
        />
        <div className="flex-1">
          <ProductGrid
            products={filtered}
            emptyMessage="No products match your filters. Try clearing a few."
          />
        </div>
      </div>
    </div>
  )
}

// ── Page shell ───────────────────────────────────────────────
export default function ProductsPage(props) {
  return (
    <Suspense fallback={<ProductsSkeleton />}>
      <ProductsContent {...props} />
    </Suspense>
  )
}