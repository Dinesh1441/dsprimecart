"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { getCategories, getProductsByCategory } from "@/lib/categories";
import { ProductCard } from "./product-card";

const PAGE_SIZE = 10;

export function CategoryProductSections() {
  const [categories, setCategories] = useState([]);
  const [sections, setSections] = useState([]); // { category, products, total, page, hasMore }
  const [loadingInitial, setLoadingInitial] = useState(true);

  // queue index: which category section is next to receive more products
  const nextQueueRef = useRef(0);
  const loadingMoreRef = useRef(false);
  const sentinelRef = useRef(null);

  // ── 1. Load categories + first 10 products of each category ──
  useEffect(() => {
    let cancelled = false;

    async function init() {
      setLoadingInitial(true);
      const cats = await getCategories();
      if (cancelled) return;
      setCategories(cats);

      const initialSections = await Promise.all(
        cats.map(async (cat) => {
          const { items, total } = await getProductsByCategory({
            categoryId: cat._id,
            limit: PAGE_SIZE,
            page: 1,
          });
          return {
            category: cat,
            products: items,
            total,
            page: 1,
            hasMore: items.length < total,
          };
        })
      );

      if (cancelled) return;
      setSections(initialSections);
      nextQueueRef.current = 0;
      setLoadingInitial(false);
    }

    init();
    return () => {
      cancelled = true;
    };
  }, []);

  // ── 2. Load next 10 products for the next category in queue ──
  const loadNext = useCallback(async () => {
    if (loadingMoreRef.current) return;
    setSections((prev) => {
      // find the next section with hasMore, starting from queue index
      const start = nextQueueRef.current;
      let targetIdx = -1;
      for (let i = start; i < prev.length; i++) {
        if (prev[i].hasMore) {
          targetIdx = i;
          break;
        }
      }
      // wrap around if we hit the end
      if (targetIdx === -1) {
        for (let i = 0; i < start; i++) {
          if (prev[i].hasMore) {
            targetIdx = i;
            break;
          }
        }
      }
      if (targetIdx === -1) return prev;

      // mark loading
      loadingMoreRef.current = true;
      const section = prev[targetIdx];
      const nextPage = section.page + 1;

      getProductsByCategory({
        categoryId: section.category._id,
        limit: PAGE_SIZE,
        page: nextPage,
      }).then(({ items, total }) => {
        setSections((curr) =>
          curr.map((s, idx) =>
            idx === targetIdx
              ? {
                  ...s,
                  products: [...s.products, ...items],
                  page: nextPage,
                  total,
                  hasMore: s.products.length + items.length < total,
                }
              : s
          )
        );
        nextQueueRef.current = (targetIdx + 1) % prev.length;
      }).finally(() => {
        loadingMoreRef.current = false;
      });

      return prev;
    });
  }, []);

  // ── 3. IntersectionObserver to trigger loadNext on scroll ──
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadNext();
        }
      },
      { rootMargin: "300px" } // trigger 300px before bottom
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [loadNext]);

  if (loadingInitial) {
    return (
      <div className="p-12 text-center text-muted-foreground">
        Loading categories…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {sections.map((section, i) => (
        <section key={section.category._id}>
          <div className={` ${i%2 == 0 ? "bg-[var(--bg-section)]" : "bg-white" } rounded-lg max-w-7xl mx-auto container mx-auto px-4 md:px-8 py-8`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl md:text-3xl font-bold">
              {section.category.name}
            </h2>
            <span className="text-sm text-muted-foreground">
              {section.products.length} / {section.total}
            </span>
          </div>

          {section.products.length === 0 ? (
            <div className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
              No products in this category.
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-3">
              {section.products.map((p, i) => (
                <ProductCard key={p._id + i + p.name} product={p} />
              ))}
            </div>
          )}

          </div>
        </section>
      ))}

      {/* sentinel for infinite scroll */}
      <div ref={sentinelRef} className="h-4" />
    </div>
  );
}