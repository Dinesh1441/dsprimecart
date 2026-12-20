"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Box, ChevronDown, Home, Info, Mail, Menu, X } from "lucide-react"
import { getCategories } from "@/lib/categories"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

type Category = {
  name: string
  slug: string
  subcategories: { name: string; slug: string }[]
}

const staticLinks = [
  { label: "Home", href: "/", icon: Home },
  // { label: "About Us", href: "/about", icon: Info },
  { label: "All Products", href: "/products", icon: Box },
  // { label: "Contact Us", href: "/contact", icon: Mail },
]

export function MobileMenu() {
  const [open, setOpen] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [expanded, setExpanded] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    getCategories().then((data) => {
      if (!cancelled) setCategories(data ?? [])
    })
    return () => {
      cancelled = true
    }
  }, [])

  // reset expanded state when sheet closes
  useEffect(() => {
    if (!open) setExpanded(null)
  }, [open])

  const toggle = (slug: string) =>
    setExpanded((prev) => (prev === slug ? null : slug))

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <button
            type="button"
            aria-label="Menu"
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-md hover:bg-accent"
          >
            <Menu className="h-5 w-5" />
          </button>
        }
      />
      <SheetContent side="left" className="w-[90vw] max-w-[320px] p-0 flex flex-col">
        <SheetHeader className="border-b px-5 py-2 text-left">
          <div className="flex items-center justify-between">
            <SheetTitle>Menu</SheetTitle>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="rounded-full p-2 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </SheetHeader>

        <nav className="flex-1 overflow-y-auto px-4 py-4">
          {/* Static links */}
          <ul className="space-y-1">
            {staticLinks.map(({ label, href, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-md px-3 py-2.5 text-xs font-medium hover:bg-slate-100"
                >
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Divider */}
          {categories.length > 0 && (
            <div className="my-4 border-t" />
          )}

          {/* Categories — collapsible */}
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Shop by Category
          </p>
          <ul className="space-y-1">
            {categories.map((category) => {
              const isOpen = expanded === category.slug
              return (
                <li key={category.slug}>
                  <button
                    type="button"
                    onClick={() => toggle(category.slug)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-xs font-medium hover:bg-slate-100"
                  >
                    <span className="capitalize">{category.name}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-muted-foreground transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <div
                    className={`grid transition-all duration-200 ease-out ${
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <ul className="ml-3 mt-1 space-y-1 border-l pl-3">
                        {category.subcategories?.map((sub) => (
                          <li key={sub.slug}>
                            <Link
                              href={`/products/${category.slug}/${sub.slug}`}
                              onClick={() => setOpen(false)}
                              className="block rounded-md px-2 py-2 text-xs text-muted-foreground hover:bg-slate-100 hover:text-foreground"
                            >
                              {sub.name}
                            </Link>
                          </li>
                        ))}
                        <li>
                          <Link
                            href={`/products/${category.slug}`}
                            onClick={() => setOpen(false)}
                            className="block rounded-md px-2 py-2 text-xs font-semibold text-red-600 hover:bg-slate-100"
                          >
                            View all {category.name} →
                          </Link>
                        </li>
                      </ul>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  )
}