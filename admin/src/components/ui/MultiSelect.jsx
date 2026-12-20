import { useEffect, useMemo, useRef, useState } from "react"
import { Check, ChevronDown, X, Search } from "lucide-react"

/**
 * Dependency-free multi-select.
 *
 * Props:
 *  - options: { value: string, label: string }[]
 *  - value: string[]
 *  - onChange: (value: string[]) => void
 *  - placeholder?: string
 *  - searchable?: boolean   (default true)
 *  - clearable?: boolean    (default true)
 *  - disabled?: boolean
 *  - nothingFoundMessage?: string
 *  - maxValues?: number
 *  - className?: string
 */
export default function MultiSelect({
  options = [],
  value = [],
  onChange,
  placeholder = "Select…",
  searchable = true,
  clearable = true,
  disabled = false,
  nothingFoundMessage = "No results found",
  maxValues,
  className = "",
}) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [highlight, setHighlight] = useState(0)

  const rootRef = useRef(null)
  const inputRef = useRef(null)
  const listRef = useRef(null)

  // Normalize to strings so matching is always reliable
  const selected = useMemo(() => value.map(String), [value])
  const optionMap = useMemo(() => {
    const m = new Map()
    options.forEach((o) => m.set(String(o.value), o))
    return m
  }, [options])

  const filtered = useMemo(() => {
    if (!search.trim()) return options
    const q = search.toLowerCase()
    return options.filter((o) => o.label.toLowerCase().includes(q))
  }, [options, search])

  // Close on outside click
  useEffect(() => {
    if (!open) return
    function onDocClick(e) {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false)
        setSearch("")
      }
    }
    document.addEventListener("mousedown", onDocClick)
    return () => document.removeEventListener("mousedown", onDocClick)
  }, [open])

  // Reset highlight when list changes
  useEffect(() => {
    setHighlight(0)
  }, [search, open])

  // Keep highlighted item visible
  useEffect(() => {
    if (!open || !listRef.current) return
    const el = listRef.current.querySelector(`[data-idx="${highlight}"]`)
    if (el) el.scrollIntoView({ block: "nearest" })
  }, [highlight, open])

  const isSelected = (v) => selected.includes(String(v))

  const toggle = (v) => {
    const sv = String(v)
    if (isSelected(sv)) {
      onChange(selected.filter((s) => s !== sv))
    } else {
      if (maxValues && selected.length >= maxValues) return
      onChange([...selected, sv])
    }
  }

  const remove = (v) => {
    onChange(selected.filter((s) => s !== String(v)))
  }

  const clearAll = (e) => {
    e.stopPropagation()
    onChange([])
  }

  const handleKeyDown = (e) => {
    if (disabled) return

    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault()
        setOpen(true)
      }
      return
    }

    if (e.key === "ArrowDown") {
      e.preventDefault()
      setHighlight((h) => Math.min(h + 1, filtered.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setHighlight((h) => Math.max(h - 1, 0))
    } else if (e.key === "Enter") {
      e.preventDefault()
      const opt = filtered[highlight]
      if (opt) toggle(opt.value)
    } else if (e.key === "Escape") {
      e.preventDefault()
      setOpen(false)
      setSearch("")
    } else if (e.key === "Backspace" && !search && selected.length > 0) {
      // Remove last pill when input is empty
      remove(selected[selected.length - 1])
    }
  }

  const selectedOptions = selected
    .map((v) => optionMap.get(v))
    .filter(Boolean)

  return (
    <div
      ref={rootRef}
      className={`relative ${className}`}
      data-open={open}
    >
      <div
        role="combobox"
        aria-expanded={open}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : 0}
        onClick={() => {
          if (disabled) return
          setOpen((o) => !o)
          if (!open && searchable) {
            setTimeout(() => inputRef.current?.focus(), 0)
          }
        }}
        onKeyDown={handleKeyDown}
        className={`input flex min-h-[38px] cursor-pointer flex-wrap items-center gap-1.5 pr-9 ${
          disabled ? "cursor-not-allowed bg-gray-50 opacity-60" : ""
        }`}
      >
        {selectedOptions.length === 0 && (
          <span className="text-sm text-gray-400">{placeholder}</span>
        )}

        {selectedOptions.map((o) => (
          <span
            key={o.value}
            className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-800"
          >
            {o.label}
            {!disabled && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  remove(o.value)
                }}
                className="rounded text-gray-500 hover:text-gray-900"
                aria-label={`Remove ${o.label}`}
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </span>
        ))}

        {/* Search input rendered inside the control when open */}
        {open && searchable && (
          <input
            ref={inputRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleKeyDown}
            onClick={(e) => e.stopPropagation()}
            placeholder="Search…"
            className="min-w-[80px] flex-1 border-0 bg-transparent p-0 text-sm outline-none focus:ring-0"
          />
        )}

        {/* Right side: clear + chevron */}
        <div className="pointer-events-none absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
          {clearable && selected.length > 0 && !disabled && (
            <button
              type="button"
              onClick={clearAll}
              className="pointer-events-auto rounded p-0.5 text-gray-400 hover:text-gray-700"
              aria-label="Clear all"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <ChevronDown
            className={`h-4 w-4 text-gray-400 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </div>
      </div>

      {open && (
        <div
          ref={listRef}
          className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-lg border bg-white py-1 shadow-lg"
        >
          {filtered.length === 0 ? (
            <div className="px-3 py-2 text-sm text-gray-500">
              {nothingFoundMessage}
            </div>
          ) : (
            filtered.map((o, idx) => {
              const checked = isSelected(o.value)
              return (
                <div
                  key={o.value}
                  data-idx={idx}
                  onMouseEnter={() => setHighlight(idx)}
                  onMouseDown={(e) => e.preventDefault()} // keep input focus
                  onClick={() => toggle(o.value)}
                  className={`flex cursor-pointer items-center justify-between px-3 py-2 text-sm ${
                    idx === highlight ? "bg-gray-100" : ""
                  } ${checked ? "font-medium" : ""}`}
                >
                  <span className="truncate">{o.label}</span>
                  {checked && <Check className="h-4 w-4 text-gray-900" />}
                </div>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}