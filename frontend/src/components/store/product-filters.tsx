"use client"

import { useRouter, useSearchParams, usePathname } from "next/navigation"
import { useEffect, useState, useCallback } from "react"
import { ChevronDown, ChevronRight, SlidersHorizontal, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

export function ProductFilters({
  categorySlug,
  subcategorySlug,
  currentCategory,
  allCategories = [],
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const currentSearch = searchParams.get("search") || ""
  const currentSort = searchParams.get("sort") || "newest"
  const currentInStock = searchParams.get("inStock") === "true"
  const [searchInput, setSearchInput] = useState(currentSearch)

  // Mobile sheet open state
  const [mobileOpen, setMobileOpen] = useState(false)

  // Which categories are expanded (by _id). Active category always expanded.
  const [expanded, setExpanded] = useState(() => {
    const init = new Set()
    if (currentCategory?._id) init.add(currentCategory._id)
    return init
  })

  // Keep active category expanded when navigating
  useEffect(() => {
    if (currentCategory?._id) {
      setExpanded((prev) => {
        if (prev.has(currentCategory._id)) return prev
        const next = new Set(prev)
        next.add(currentCategory._id)
        return next
      })
    }
  }, [currentCategory?._id])

  // Debounce search → URL
  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString())
      if (searchInput) params.set("search", searchInput)
      else params.delete("search")
      router.replace(`${pathname}?${params.toString()}`)
    }, 400)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput])

  const updateParam = useCallback(
    (key, value) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) params.set(key, value)
      else params.delete(key)
      router.replace(`${pathname}?${params.toString()}`)
    },
    [router, pathname, searchParams]
  )

  function navigateCategory(slug, subSlug) {
    if (!slug) {
      router.push("/products")
      setMobileOpen(false)
      return
    }
    if (!subSlug) {
      router.push(`/products/${slug}`)
      setMobileOpen(false)
      return
    }
    router.push(`/products/${slug}/${subSlug}`)
    setMobileOpen(false)
  }

  function toggleCategory(id) {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function clearAll() {
    setSearchInput("")
    router.push("/products")
  }

  const hasActiveFilters =
    !!categorySlug || !!subcategorySlug || !!currentSearch || currentInStock

  // ── Shared filter content (rendered in both desktop sidebar and mobile sheet) ──
  const filtersContent = (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold tracking-tight">Filters</h2>
        {hasActiveFilters && (
          <button
            onClick={clearAll}
            className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
          >
            <X className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      {/* Search */}
      <div>
        <h3 className="mb-2 text-sm font-semibold">Search</h3>
        <Input
          type="search"
          placeholder="Search products..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
      </div>

      {/* Categories — collapsible tree */}
      <div>
        <h3 className="mb-2 text-xs font-semibold">Categories</h3>
        <ul className="space-y-0.5">
          <li>
            <button
              onClick={() => navigateCategory()}
              className={`flex w-full items-center rounded-md px-2 py-1.5 text-left text-xs transition-colors ${
                !categorySlug
                  ? "bg-red-50 font-semibold text-red-600"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              All Products
            </button>
          </li>

          {allCategories.map((cat) => {
            const isActive = categorySlug === cat.slug && !subcategorySlug
            const isCurrent = currentCategory?._id === cat._id
            const isOpen = expanded.has(cat._id)
            const hasSubs = (cat.subcategories?.length ?? 0) > 0

            return (
              <li key={cat._id}>
                <div
                  className={`flex items-center rounded-md text-xs transition-colors ${
                    isActive
                      ? "bg-red-50 text-red-600"
                      : isCurrent
                      ? "bg-slate-50 text-slate-900"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {hasSubs ? (
                    <button
                      type="button"
                      onClick={() => toggleCategory(cat._id)}
                      aria-label={isOpen ? "Collapse" : "Expand"}
                      className="flex h-8 w-7 items-center justify-center text-slate-400 hover:text-slate-700"
                    >
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </button>
                  ) : (
                    <span className="w-7" />
                  )}
                  <button
                    onClick={() => navigateCategory(cat.slug)}
                    className={`flex-1 py-1.5 pr-2 text-left ${
                      isActive ? "font-semibold" : ""
                    }`}
                  >
                    {cat.name}
                  </button>
                </div>

                {hasSubs && isOpen && (
                  <ul className="ml-7 mt-0.5 space-y-0.5 border-l border-slate-200 pl-2">
                    <li>
                      <button
                        onClick={() => navigateCategory(cat.slug)}
                        className={`block w-full rounded-md px-2 py-1 text-left text-xs transition-colors ${
                          isCurrent && !subcategorySlug
                            ? "font-semibold text-blue-600"
                            : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                        }`}
                      >
                        All {cat.name}
                      </button>
                    </li>
                    {cat.subcategories.map((sub) => {
                      const subActive =
                        isCurrent && subcategorySlug === sub.slug
                      return (
                        <li key={sub._id}>
                          <button
                            onClick={() =>
                              navigateCategory(cat.slug, sub.slug)
                            }
                            className={`block w-full rounded-md px-2 py-1 text-left text-xs transition-colors ${
                              subActive
                                ? "font-semibold text-blue-600"
                                : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                            }`}
                          >
                            {sub.name}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>
      </div>

      {/* In stock */}
      <label className="flex cursor-pointer items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-xs hover:bg-slate-50">
        <input
          type="checkbox"
          checked={currentInStock}
          onChange={(e) =>
            updateParam("inStock", e.target.checked ? "true" : null)
          }
          className="h-4 w-4 rounded border-slate-300 text-red-600 focus:ring-red-500"
        />
        <span>In stock only</span>
      </label>

      {/* Sort */}
      <div>
        <h3 className="mb-2 text-xs font-semibold">Sort</h3>
        <select
          value={currentSort}
          onChange={(e) => updateParam("sort", e.target.value)}
          className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs focus:border-red-400 focus:outline-none focus:ring-1 focus:ring-red-400"
        >
          <option value="newest">Newest</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="name">Name: A to Z</option>
        </select>
      </div>
    </div>
  )

  return (
    <>
      {/* ── Mobile: Filters button + Sheet ───────────────────────── */}
      <div className="md:hidden">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger
            render={
              <button
                type="button"
                className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-medium shadow-sm hover:bg-slate-50"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
                {hasActiveFilters && (
                  <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[10px] font-semibold text-white">
                    {[
                      categorySlug && "cat",
                      subcategorySlug && "sub",
                      currentSearch && "search",
                      currentInStock && "stock",
                    ].filter(Boolean).length}
                  </span>
                )}
              </button>
            }
          />
          <SheetContent
            side="left"
            className="w-[90vw] max-w-[340px] p-0 flex flex-col"
          >
            <SheetHeader className="border-b px-5 py-2 text-left">
              <div className="flex items-center justify-between">
                <SheetTitle>Filters</SheetTitle>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close filters"
                  className="rounded-full p-2 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto p-5">
              {filtersContent}
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* ── Desktop: sticky sidebar ──────────────────────────────── */}
      <aside className="hidden md:block w-72 shrink-0 rounded-xl border-2 border-red-400 bg-white p-5 shadow-sm">
        <div className="sticky top-24">{filtersContent}</div>
      </aside>
    </>
  )
}