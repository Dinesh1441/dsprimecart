"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"

const sections = ["Description", "Shipping", "Returns"]

export function ProductAccordion({ product }) {
  const [open, setOpen] = useState(new Set())

  function toggle(section) {
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(section)) next.delete(section)
      else next.add(section)
      return next
    })
  }

  return (
    <div>
      {sections.map((section) => {
        const isOpen = open.has(section)
        return (
          <div
            key={section}
            className="border bg-white border-2 px-4 rounded-lg mb-2"
          >
            <h3>
              <button
                type="button"
                onClick={() => toggle(section)}
                aria-expanded={isOpen}
                aria-controls={`panel-${section}`}
                id={`trigger-${section}`}
                className="flex w-full items-center justify-between gap-4 py-3 text-left text-sm font-medium hover:text-foreground transition-colors"
              >
                <span>{section}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
            </h3>

            <div
              id={`panel-${section}`}
              role="region"
              aria-labelledby={`trigger-${section}`}
              hidden={!isOpen}
              className="pb-4 text-sm leading-relaxed text-muted-foreground max-w-2xl"
            >
              {section === "Description" && (
                <div className="space-y-3">
                  <div dangerouslySetInnerHTML={{__html: product.longdes || product.shortdes || ""}} />
                  <ul className="list-disc pl-5 space-y-1">
                    <li>
                      Category:{" "}
                      {product.categoryIds?.[0]?.name ?? "Uncategorized"}
                    </li>
                    <li>SKU: {product._id.slice(-6).toUpperCase()}</li>
             
                  </ul>
                </div>
              )}
              {section === "Shipping" && (
                <p>
                  Free shipping on every order. Orders ship
                  within 7 business days.
                </p>
              )}
              {section === "Returns" && (
                <p>
                  We accept returns within 7 days of delivery for unused items in their original packaging. Returns are only accepted for incorrect or defective items.
                </p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}