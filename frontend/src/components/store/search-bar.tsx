"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Search, X, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { searchProducts } from "@/lib/products"

const PAGE_SIZE = 6

export function SearchBar() {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [page, setPage] = useState(1)
  const [hasNext, setHasNext] = useState(false)

  const router = useRouter()

  const inputRef = useRef(null)
  const scrollRef = useRef(null)
  const requestIdRef = useRef(0)

  const BackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || ""

  // ── Single source of truth for "reset everything" ──────
  function resetSearch() {
    requestIdRef.current += 1
    setOpen(false)
    setQuery("")
    setResults([])
    setLoading(false)
    setLoadingMore(false)
    setPage(1)
    setHasNext(false)
  }

  // ── Reset + fetch page 1 when term changes ─────────────
  useEffect(() => {
    const term = query.trim()

    if (!term) {
      setResults([])
      setOpen(false)
      setLoading(false)
      setLoadingMore(false)
      setPage(1)
      setHasNext(false)
      return
    }

    setOpen(true)
    setLoading(true)
    setResults([])
    setPage(1)
    setHasNext(false)

    const myId = ++requestIdRef.current
    const timer = setTimeout(async () => {
      const { items, hasNext } = await searchProducts(term, {
        page: 1,
        limit: PAGE_SIZE,
      })
      if (requestIdRef.current !== myId) return
      setResults(items)
      setHasNext(hasNext)
      setLoading(false)
    }, 300)

    return () => clearTimeout(timer)
  }, [query])

  // ── Load next page on scroll ───────────────────────────
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    function onScroll() {
      if (!open || loading || loadingMore || !hasNext) return
      const distanceToBottom =
        el.scrollHeight - el.scrollTop - el.clientHeight
      if (distanceToBottom < 80) loadMore()
    }

    el.addEventListener("scroll", onScroll, { passive: true })
    return () => el.removeEventListener("scroll", onScroll)
  }, [open, loading, loadingMore, hasNext, page, query, results])

  async function loadMore() {
    const term = query.trim()
    if (!term) return
    if (loadingMore || !hasNext) return

    setLoadingMore(true)
    const nextPage = page + 1
    const myId = requestIdRef.current

    const { items, hasNext: more } = await searchProducts(term, {
      page: nextPage,
      limit: PAGE_SIZE,
    })

    if (requestIdRef.current !== myId) {
      setLoadingMore(false)
      return
    }

    setResults((prev) => {
      const seen = new Set(prev.map((p) => p._id))
      return [...prev, ...items.filter((p) => !seen.has(p._id))]
    })
    setPage(nextPage)
    setHasNext(more)
    setLoadingMore(false)
  }

  // ── Esc → reset ────────────────────────────────────────
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") {
        resetSearch()
        inputRef.current?.blur()
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleSubmit(e) {
    e.preventDefault()
    if (!query.trim()) return
    setOpen(false)
    router.push(`/products?search=${encodeURIComponent(query.trim())}`)
  }

  function handleSelect() {
    // Navigation is handled by <Link>; just close + clear here.
    setOpen(false)
    setQuery("")
  }

  function clear() {
    resetSearch()
    inputRef.current?.focus()
  }

  const showDropdown = open && query.trim().length > 0

  return (
    <>
      {/* ── Invisible backdrop — only when dropdown is open ── */}
      {showDropdown && (
        <div
          aria-hidden="true"
          onClick={resetSearch}
          className="fixed inset-0 z-40 bg-transparent"
        />
      )}

      {/* ── Search container — sits ABOVE the backdrop ─────── */}
      <div className="relative z-50 w-full max-w-xl">
        <form onSubmit={handleSubmit} className="relative w-full">
          <Input
            ref={inputRef}
            type="search"
            placeholder="Search products..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.trim() && setOpen(true)}
            className="h-10 w-full border-2 border-red-500 pr-10"
            aria-label="Search products"
            aria-expanded={showDropdown}
            aria-controls="search-results"
            autoComplete="off"
          />
{/* 
          {query && (
            <button
              type="button"
              onClick={clear}
              aria-label="Clear search"
              className="absolute right-10 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )} */}

          <button
          
            className="absolute right-0 top-0 h-full px-3"
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
          </button>
        </form>

        {showDropdown && (
          <div
            id="search-results"
            role="listbox"
            ref={scrollRef}
            className="absolute left-0 right-0 top-full z-50 mt-1 max-h-96 overflow-y-auto rounded-lg border bg-white shadow-xl"
          >
            {loading && (
              <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Searching…
              </div>
            )}

            {!loading && results.length === 0 && (
              <div className="px-4 py-6 text-center text-sm text-muted-foreground">
                No products found for{" "}
                <span className="font-medium text-foreground">“{query}”</span>
              </div>
            )}

            {!loading && results.length > 0 && (
              <>
                <ul className="divide-y">
                  {results.map((product) => {
                    const src = product.image?.startsWith("http")
                      ? product.image
                      : `${BackendUrl}${product.image ?? ""}`

                    return (
                      <li key={product._id}>
                        <Link
                          href={`/product/${product.slug}`}
                          onClick={handleSelect}
                          className="flex items-center gap-3 px-3 py-2 hover:bg-slate-50"
                        >
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border bg-slate-50 shadow-md border border-2 border-white">
                            <Image
                              src={src || "/product.webp"}
                              alt={product.name}
                              fill
                              sizes="48px"
                              className="object-contain"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-1 text-sm font-medium">
                              {product.name}
                            </p>
                            <div className="flex items-baseline gap-2 text-xs">
                              <span className="font-semibold text-foreground">
                                ₹{product.price}
                              </span>
                              {product.mrp && product.mrp > product.price && (
                                <span className="text-muted-foreground line-through">
                                  ₹{product.mrp}
                                </span>
                              )}
                            </div>
                          </div>
                        </Link>
                      </li>
                    )
                  })}
                </ul>

                {loadingMore && (
                  <div className="flex items-center justify-center gap-2 border-t py-3 text-xs text-muted-foreground">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Loading more…
                  </div>
                )}

                {!hasNext && !loadingMore && results.length >= PAGE_SIZE && (
                  <div className="border-t px-4 py-2 text-center text-xs text-muted-foreground">
                    End of results
                  </div>
                )}

                <button
                  onClick={handleSubmit}
                  className="flex w-full items-center justify-center gap-1 border-t bg-slate-50 py-2.5 text-sm font-medium text-red-600 hover:bg-slate-100"
                >
                  See all results for “{query}”
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </>
  )
}